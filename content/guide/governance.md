---
title: 治理：限流、熔断与并发
description: RateLimit 两种算法、CircuitBreaker 三相、并发闸门、键级 limit_conn、超时与报体上限的真实语义与参数。
section: guide
order: 4
---

# 治理：限流、熔断与并发

治理组件分布在四个 crate：

| crate | 能力 | feature |
|-------|------|---------|
| `xorevia-ratelimit` | 限流（令牌桶 / nginx 精确漏桶） | `rate-limit` |
| `xorevia-breaker` | 熔断（三相 + 半开探测） | `circuit-breaker` |
| `xorevia-guard` | 并发闸门、超时、报体上限、键级 `limit_conn` | 基础防护（`limit-conn` 单独门控） |
| `xorevia-trace` | 请求耗时与慢请求告警 | `trace` |

**先注册的中间件在外层。** 治理链的顺序决定"谁先拒绝"，装配时要刻意安排。

---

## 1. 限流 `RateLimit`

### 1.1 两种算法（nginx 两种都有，语义不同）

| 算法 | `burst` 的含义 | 对应 |
|------|---------------|------|
| `LimitAlgorithm::TokenBucket`（**默认**） | **令牌个数**，突发能力 = `burst` | 与 nginx `limit_req burst=N` 的"允许 N 个突发"直觉一致 |
| `LimitAlgorithm::LeakyBucket` | **允许超出速率的毫秒数** | nginx `limit_req` 的**精确算法** |

漏桶记账：记 `excess`（超出速率的毫秒数），每经过 `ms` 毫秒减去 `rate * ms / 1000`，
本次请求让 `excess += 1000`；`excess > burst` 即拒绝，`excess > delay` 时按 `excess - delay` 延迟放行。

> **单位陷阱**：nginx 的 `burst` 与 `delay` 都是**请求个数**，不是毫秒。
> 内部记账用 1/1000 请求为单位，比较前要 ×1000。

切换算法：

```rust
use xorevia::middleware::ratelimit::RateLimit;

let rl = RateLimit::per_ip(40, 120)   // 每秒补 40，突发容量 120
    .leaky_bucket()                   // 换成 nginx 精确漏桶
    .nodelay(false)                   // 突发请求延迟排队而不是立即放行
    .delay_requests(8)                // nginx limit_req delay=8
    .with_status(StatusCode::TOO_MANY_REQUESTS);
```

### 1.2 键策略

| 构造 | 键 |
|------|-----|
| `RateLimit::per_ip(rate, burst)` | 客户端 IP |
| `RateLimit::per_key(rate, burst, key_fn)` | 自定义（用户 ID / 租户 / 路径组） |
| `RateLimit::per_path_prefix(rate, burst, prefix)` | 路径前缀 |

**`trust_proxy` 关闭时，键就是 TCP 对端**，杜绝靠伪造 `X-Forwarded-For` 绕过限流。
没有可信代理时客户端自带的转发头会被整条丢弃；`::ffff:a.b.c.d` 与 `a.b.c.d` 归一化成同一个源
（否则同一台主机会在名单/限流/审计里变成两个来源）。

### 1.3 桶的生命周期

| Builder | 作用 |
|---------|------|
| `with_idle_ttl(Duration)` | 空闲多久后回收桶 |
| `max_keys(usize)` | 活跃键上限，`0` = 不限制 |
| `active_buckets()` | 当前活跃桶数 |
| `sweep()` | 手动触发回收扫描 |

回收按请求计数周期性触发（`sweep_interval`），不是定时器。

> **`max_keys` 只约束本进程**，不跨 worker / 进程共享。
> 同样地，限流 zone **没有跨 socket 共享**——多进程部署时每个进程各算各的。

### 1.4 拒绝响应

拒绝时带 `Retry-After`（距下一个令牌的秒数）。
给这类"自带专属头"的错误响应追加头时，要**先生成响应再 `headers_mut().insert`**，
不要用 `with_header`（它会升级成 `Custom` 并丢掉那个头）。

---

## 2. 熔断 `CircuitBreaker`

三相状态机 `BreakerPhase`：闭合 → 打开 → 半开 → 闭合。

```rust
use xorevia::middleware::breaker::CircuitBreaker;

let cb = CircuitBreaker::builder()
    .threshold(5)                    // 连续失败多少次后打开
    .cooldown(Duration::from_secs(10))
    .key_depth(2)                    // 键的路径深度
    .half_open_probes(3);            // 半开态放多少个探测请求
```

| Builder / 方法 | 作用 |
|---------------|------|
| `threshold(n)` | 触发打开的失败次数 |
| `cooldown(d)` | 打开后多久进入半开 |
| `key_depth(depth)` | 按路径前 N 段分键 |
| `half_open_probes(n)` | 半开态探测请求数 |
| `phase(key)` | 查询某键当前相位 |
| `tracked()` | 当前跟踪的键数 |

熔断是**主动**保护，与反向代理的被动上游摘除是两套机制（后者见[反向代理](reverse-proxy)）。

---

## 3. 并发闸门 `MaxConcurrency`

```rust
use xorevia::middleware::guard::MaxConcurrency;

let gate = MaxConcurrency::new(512);            // 超出立即 503
let gate = MaxConcurrency::with_wait(512, dur); // 超出先等，等不到再 503
```

| 方法 | 作用 |
|------|------|
| `new(permits)` | 快速 503 |
| `with_wait(permits, timeout)` | 带等待窗口 |
| `available()` | 当前剩余许可 |

---

## 4. 键级并发 `LimitConn`

feature `limit-conn`，对标 nginx `limit_conn`，但**语义有差别**。

```rust
use xorevia::middleware::guard::LimitConn;
use xorevia::middleware::guard::limit_conn::ConnKey;

let lc = LimitConn::per_ip(10);
let lc = LimitConn::per_header("x-tenant", 10);
let lc = LimitConn::new(10, ConnKey::header("x-tenant")).with_status(StatusCode::SERVICE_UNAVAILABLE);
```

| 构造 | 键 |
|------|-----|
| `per_ip(limit)` | 客户端 IP |
| `per_header(name, limit)` | 指定头的值 |
| `new(limit, ConnKey)` | 自定义键（IP / 头 / 路径） |

**必须知道的三点**：

1. 数的是**在途请求**，不是 TCP 连接。一个 keep-alive 连接上串行的多个请求不会叠加计数。
2. 许可在**响应生成时**释放，不是 socket 关闭时。所以它不能用来"限制同时在线的流式连接数"。
3. **每条退出路径都归还许可**（含错误与取消）——这是被单测钉住的不变式，
   否则一次 panic 就会永久吃掉一个许可。
4. **键缺失时忽略该请求**，不是当成"对所有人无限"。

`active_keys()` 返回当前活跃键数。

---

## 5. 超时与报体上限

```rust
use xorevia::middleware::guard::{Timeout, BodyLimit};

let t = Timeout::new(Duration::from_secs(30));   // 单请求预算，超时 408
let b = BodyLimit::mb(2);                        // 报体上限，超出 413
let b = BodyLimit::new(2 * 1024 * 1024);
```

| 组件 | 行为 |
|------|------|
| `Timeout::new(dur)` | 单请求处理预算，超时 **408** |
| `Timeout::limit()` | 读回配置值 |
| `BodyLimit::new(max)` / `mb(n)` | 超过 `max_body_bytes` → **413**，且**handler 根本不会被调用** |

服务端侧还有两个独立的超时，语义不同：

- `read_timeout`：**半个请求**的接收窗口，超时 408；
- `keepalive_idle`：keep-alive 空闲窗口，**绝不被 `read_timeout` 钳制**（这是被单测钉住的不变式）；
- `write_timeout`：写响应窗口。

达到 `max_keepalive_requests` 时，最后一个响应必须带 `Connection: close` **干净收尾**，
而不是硬切连接。

---

## 6. multipart 的边界

feature `multipart`：

- **没有 boundary → 400**，绝不猜分隔符；
- 超过 `max_body_bytes` → **413**，handler 不被调用；
- 文件字节含 CRLF 必须**逐字节往返一致**；
- 上传的 `filename` 是**不可信输入**：落盘名不得含 `..` 或分隔符，
  且 `canonicalize` 之后必须仍在上传目录内。

---

## 7. 装配顺序

共享层 `app-shared::build_with()` 的分段链，**先注册者在外层**：

```text
CatchPanic            最外层：每请求 panic 隔离（依赖 panic = "unwind"）
SecureHeaders         安全头
治理中间件            限流 / 熔断 / 并发 / 超时 / 报体上限
AdminGuard            业务鉴权（必须在治理之后、mount 之前）
路由与静态引擎
```

`AdminGuard` 放在治理之后、`mount` 之前，是为了让**未命中业务路由**的请求也经过令牌校验。

TOML 侧对应的旋钮（独立版）：

```toml
[governance]
rate_limit_burst = 120
rate_limit_refill = 40
max_concurrency = 512
request_timeout = "30s"
```

具体键名与默认值见[配置项参考](../reference/config-keys)。
**某节需要的 feature 没编进来时，独立版会在启动期报错**，不会静默忽略。

---

## 8. 与 nginx 的差异（诚实清单）

| 项 | nginx | Xorevia |
|----|-------|------|
| `limit_req` 算法 | 漏桶 | **两种都有**：默认令牌桶，`leaky_bucket()` 切到 nginx 精确算法 |
| `nodelay` / `delay=N` | 支持 | 支持（`nodelay(bool)` / `delay_requests(n)`） |
| 拒绝码 | 可配 | 可配（`with_status`） |
| zone 共享 | 跨 worker 共享内存 | **不跨进程共享**，每进程各算各的 |
| `limit_conn` 计数对象 | TCP 连接 | **在途请求**，响应生成时释放 |
| 上游被动摘除 | `max_fails` / `fail_timeout` | 见[反向代理](reverse-proxy) |

---

## 相关页面

- [反向代理](reverse-proxy) —— 上游重试与被动摘除
- [可观测性](observability) —— 限流/熔断指标
- [配置项参考](../reference/config-keys)
- [从 nginx 迁移](../migration/nginx-to-xorevia) —— `limit_req` / `limit_conn` 配方