---
title: 反向代理
description: 上游分组与六种负载均衡、重试预算与幂等判定、头处理与隐藏集、连接池、proxy_cache，以及与 nginx 的逐条差异。
section: guide
order: 5
---

# 反向代理

`xorevia-proxy` 是**自研上游客户端**（不是套 hyper），含连接池、负载均衡、主动探测、
流式下游、https 上游、`Upgrade`/WebSocket 101 隧道、`proxy_redirect` / `proxy_cookie_*` 重写。

feature：`proxy`，https 上游再加 `proxy-tls-upstream`；gRPC 用 `grpc` / `grpc-tls-upstream`。

---

## 1. 最小可用（TOML）

```toml
[proxy]
connect_timeout = "5s"
read_timeout    = "60s"
write_timeout   = "60s"

[[proxy.upstream]]
name      = "backend"
algorithm = "round_robin"
keepalive = 32

[[proxy.upstream.server]]
address = "127.0.0.1:9001"
weight  = 3

[[proxy.upstream.server]]
address = "127.0.0.1:9002"

[[proxy.route]]
match      = "prefix"
path       = "/api"
proxy_pass = "http://backend"
```

`proxy_pass = "http://<name>"` 引用上游分组名；也可以直接写 `http://host:port`。
IPv6 地址写 `[::1]:9000`，**不带 scheme**。

> **主机名绝不能用 `split(':')` 拆**：`https://[::1]:8443` 必须解析出 `[::1]`，
> 裸 v6（`2001:db8::1`）必须**报错而不是猜一个端口**。一律走 `xorevia_core::util::addr::split_authority`。

---

## 2. 上游分组参数

`[[proxy.upstream]]`：

| 键 | 说明 |
|----|------|
| `name` | 分组名，`proxy_pass` 里引用 |
| `algorithm` | `round_robin`（默认）/ `least_conn` / `ip_hash` / `hash` |
| `hash_key` | `hash` 的键：`$remote_addr` / `$uri` / `$http_<name>` |
| `max_conns` | 全组统一最大并发，`0` = 不限 |
| `max_fails` | 全组统一连续失败阈值（**受控偏差：nginx 是逐台**） |
| `fail_timeout` | 摘除冷却，组级缺省，逐台可覆盖 |
| `keepalive` | 连接池里**每个上游地址**最多缓存的空闲连接数 |
| `keepalive_timeout` | 空闲连接在池里的最长存活时间 |
| `keepalive_requests` | 单条连接承载的请求数上限，达到即关闭不再复用 |
| `zone` | 接受并校验语法；**单进程无共享内存**，状态本就是进程级唯一 |
| `resolver` | 显式 DNS 服务器（`ip[:port]`，空格分隔，缺省端口 53）；缺省走系统解析器 |
| `resolver_timeout` | 单次 DNS 查询时长，缺省 5s（与 nginx 一致） |

`[[proxy.upstream.server]]`：

| 键 | 说明 |
|----|------|
| `address` | `host:port`，IPv6 写 `[::1]:9000` |
| `weight` | ≥1，省略 = 1 |
| `backup` | 主组全不可用时才启用 |
| `down` | 永久停用 |
| `max_conns` / `max_fails` / `fail_timeout` | 逐台覆盖，缺省回落组级 |

---

## 3. 负载均衡

| 算法 | 与 nginx 的关系 |
|------|----------------|
| `round_robin` | 平滑加权轮询 |
| `least_conn` | 最少连接（按权重归一） |
| `ip_hash` | 按客户端 IP |
| `hash $key` | **落点与 nginx 逐键一致**：`(crc32(KEY) >> 16) & 0x7fff` 累加 + 总权重取模；空键或单台退回轮询 |
| 一致性哈希 | **ketama，落点与 nginx 逐键一致**：CRC32 + `weight*160` 虚拟节点 + 链式推进不 finalize；加/删一台只影响约 1/4 的键 |
| sticky cookie | 会话亲和，上游 ID = **`md5(地址)` 的十六进制**（与 nginx 同口径）；认不出的 ID **回退正常选路而不是报错** |

一致性哈希有 200 组由 nginx 独立复算的参考落点钉住，不是"看起来像"。

### `max_conns` 的语义

- 达到上限的上游必须被**跳过**；
- **全部饱和时报 503**，且 fail-open **不**在饱和时兜底；
- `max_conns = 0` 表示不限。

---

## 4. 重试与失败判定

这一节的每条都被单测钉住，因为它们都是"看起来对、实际会把请求打两遍"的地方。

### 4.1 重试预算

- 初值 = **上游台数**（`min(N, 台数)`）；
- **一台上游绝不重试同一台**——重发等于把一个请求打两遍；
- **池化连接失效不消耗 try 额度**（nginx 的 `u->peer.cached && ERROR → tries++`），
  否则连接池没清干净会变成客户端 502；
- `proxy_next_upstream_timeout` 用尽后**不得再换台**（即使次数预算还有）；
  `Duration::ZERO` = 不限时（与 nginx 默认同义）。

### 4.2 幂等判定（逐项对齐 nginx）

- **只有 POST / LOCK / PATCH 算非幂等**；
- GET / HEAD / OPTIONS / **PUT / DELETE** 都可换台重试；
- 非幂等方法要重试需显式 `non_idempotent`。

### 4.3 哪些响应算失败

- **`http_403` / `http_404` 不计入上游失败**（nginx 的 `NGX_PEER_NEXT`），
  也**不参与被动摘除**；
- `proxy_next_upstream` 可配：`error` / `timeout` / `invalid_header` / `http_500` … / `non_idempotent` / `off`。

---

## 5. 头处理

### 5.1 `proxy_set_header`

- **空值 = 删除该头**，不是发一个空值；
- 头值里的 **CR/LF 必须剔除**（否则可注入新头）；
- 同名规则**只留一条**。

### 5.2 默认隐藏集（逐项对齐 nginx）

默认从上游响应里隐藏：`Date`、`Server`、`X-Pad`、`X-Accel-*`。

- `proxy_pass_header` 才能**取消其中某一项**；
- **`proxy_ignore_headers` ≠ hide**：被 ignore 的头**照常发给客户端**，
  只是不参与缓存/过期等内部判定。

### 5.3 客户端 IP 转发

- `::ffff:a.b.c.d` 必须归一化成 v4，`[2001:db8::1]` 与 `fe80::1%eth0` 两种形式都要容忍；
- 没有可信代理时，客户端自带的 `X-Forwarded-For` **整条丢弃**。

### 5.4 重写

`proxy_redirect`、`proxy_cookie_domain`、`proxy_cookie_path` 按 nginx 语义重写上游返回的
`Location` / `Refresh` 与 Cookie 属性。

---

## 6. 报体分帧与流式

**上行分帧声明唯一**：

- 定长报体 → `Content-Length`；
- 流式 / 文件上传 → `Transfer-Encoding: chunked`；
- **两者绝不并存**。

下游响应是**流式**的，大文件不整读进内存。
`Upgrade` / WebSocket 走 101 隧道，隧道建立后双向裸转发。

`proxy_http_version` 可配（gRPC 需要 h2）。

---

## 7. https 上游：始终校验，没有跳过开关

| 情况 | 结果 |
|------|------|
| 证书链不受信任 | **502** |
| 主机名不匹配 | **502** |
| 没配信任根，或 `tls-upstream` feature 关 | **拨号前就 501** |
| 任何情况 | **绝不降级成明文** |

**包里不存在"跳过校验"开关。** 这是刻意的：一个能关掉的校验等于没有校验。

TOML 侧：`proxy_pass = "https://..."` 时必须配 `[proxy.tls]`（信任根）；
反过来配了 tls 却用 `http://` 会在启动期报错。

---

## 8. `proxy_cache`

feature `proxy-cache`，进程内 GET 响应缓存。

|  directive | 语义 |
|-----------|------|
| `proxy_cache_valid` | **不写状态码时用 nginx 默认集合 `{200, 301, 302}`**，不是"全部状态码"；配了表就**只**缓存表里的状态码 |
| `proxy_cache_lock` | leader 必须**先写缓存再唤醒等待者**——顺序反了请求合并就失效，N 个并发请求会各自回源 |
| `proxy_cache_min_uses` | **首次命中在第 `min_uses + 1` 次请求**；"恰好达标"那次仍回源写入，计数跨回源**不重置**（否则门槛永远达不到）。达标前条目已在缓存里但**不可见** |
| `proxy_cache_key` | 支持 nginx 变量（`$scheme` / `$host` / `$request_uri` / `$uri` / `$args` / `$http_*` / `$cookie_*` …） |
| `proxy_cache_revalidate` | 回源带条件头 |

---

## 9. 路由匹配

`[[proxy.route]]` 的 `match` 取值：

| 值 | nginx 等价 |
|----|-----------|
| `prefix` | `location /prefix` |
| `exact` | `location = /path` |
| `prefix_no_regex` | `location ^~ /prefix` |
| `regex` | `location ~ pattern` |
| `regex_ci` | `location ~* pattern` |
| `named` | `location @name`（**不参与 URI 匹配**，只由内部跳转命中） |

匹配顺序逐条照抄 nginx：**精确 → 最长前缀 / `^~` 命中即止 → 书写顺序首个正则 → 最长前缀兜底**。

> `location @named` 的**内部重定向栈没有实现**：`error_page` / `try_files` 跳转到命名 location
> 这条路径不支持，已登记为缺口。

`proxy_pass` 里可带路径重写（`path_rewrite`），启动期校验。

---

## 10. 与 nginx 的差异（诚实清单）

| 项 | 差异 |
|----|------|
| `max_fails` | Xorevia 是**组级统一**阈值，nginx 是逐台（逐台可覆盖，但缺省口径不同） |
| `zone` | 接受并校验语法，但**单进程无共享内存**，状态本就是进程级唯一 |
| `limit_req` zone | 同样不跨进程共享 |
| `location @named` | 内部重定向栈未实现 |
| https 上游 | **没有** `proxy_ssl_verify off` 这类开关 |
| 上游客户端 | 自研，不是 hyper；连接池 / 探测 / 流式都在 `xorevia-proxy` 内 |

---

## 相关页面

- [TLS](tls) —— 下游 TLS 与上游信任根
- [治理](governance) —— 限流与熔断
- [配置项参考](../reference/config-keys)
- [从 nginx 迁移](../migration/nginx-to-xorevia) —— `proxy_pass` 配方与指令映射