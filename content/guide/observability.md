---
title: 可观测性
description: 内建探针、Prometheus 指标与 stub_status、结构化日志、访问日志、慢请求告警与 RequestId 贯穿。
section: guide
order: 7
---

# 可观测性

四个 crate 分工：

| crate | 能力 | feature |
|-------|------|---------|
| `xorevia-telemetry` | 日志 + 进程内指标 + `stub_status` 文本页 | 日志常驻；指标需 `metrics` |
| `xorevia-trace` | 请求耗时、慢请求告警、RequestId | `trace` |
| `xorevia-accesslog` | `log_format` / `access_log` | `access-log` |
| `xorevia-core::stats` | 进程级连接统计 | 常驻 |

---

## 1. 内建探针

框架自动注册四个端点（`App` 的内建观测路由）：

| 路径 | 用途 |
|------|------|
| `/api/health` | **存活**探针 |
| `/api/ready` | **就绪**探针（优雅关闭排空期间会变化） |
| `/api/info` | **自述**：服务名、编入的能力、路由快照 |
| `/api/_metrics` | 指标，默认 JSON |

```bash
curl http://127.0.0.1:8080/api/health
curl http://127.0.0.1:8080/api/info
curl http://127.0.0.1:8080/api/_metrics
curl "http://127.0.0.1:8080/api/_metrics?format=prometheus"
```

### `/api/info` 只宣告真正生效的东西

这是被端到端钉住的不变式：`extensions[]` 里每一项的 `wired` 字段
**由它自己的 feature 推导**，不是写死的清单。

`UNWIRED_EXTENSIONS` 列出 `xorevia-h2` / `xorevia-h3` / `xorevia-mail` / `xorevia-stream`：
h2 的 `wired` 来自 `http2`（在 `default` 里），h3 来自 `http3`（默认关）。
**编入 ≠ 生效**：h3 还需要运行时 `ServerConfig::with_http3`。

`service` 字段与 `Server:` 头、`X-Powered-By`、线程名前缀**必须同源**——
所以 `service_name` 是 `build()` 的参数而不是事后 `configure`，
否则 `/api/info` 在装配末尾登记时拿到的还是旧值，自述就与响应头不一致。

---

## 2. Prometheus 指标

feature `metrics`。文本 exposition 的格式被**逐字断言**钉住：

- **每个指标族都有自己的 `# TYPE`**；
- 直方图必须发出**累积 `le` 桶** + `{le="+Inf"}` + `_count` + `_sum`；
- **`_sum` 只来自真实累积值**，不是估算或补零。

直方图桶边界是常量 `LATENCY_BOUNDS_US`。

### 测试纪律：全局态必须串行

指标是**进程级全局态**，测试默认并行跑。动指标的每个用例都必须持 `test_guard()`
并做**增量断言**（不要断言绝对值）。

**锁必须覆盖每一个用例**：只要有一个跑链条的用例漏了锁，
"计数没有增加"这类**否定断言**就会随机翻红——在 `--all-features` 与工作区统一后必现。

---

## 3. `stub_status`

`xorevia_core::stats::stub_status_text()` 产出 nginx 形状的连接统计文本页，
由 `xorevia-telemetry::status` 提供响应。字段与 nginx `stub_status` 同义
（active / accepts / handled / requests / reading / writing / waiting）。

---

## 4. 日志

```rust
xorevia::telemetry::log(
    Level::Info,
    "admin-guard",
    &format!("拒绝未授权访问 {} (rid={})", req.path(), id),
);
```

| 级别 | 用途 |
|------|------|
| `Debug` | 每请求细节、协议错误（默认不刷屏） |
| `Info` | 启动/监听、优雅关闭排空统计、业务审计事件 |
| `Warn` | 慢请求、TLS 配置无效、残留任务被 abort |
| `Error` | 5xx 内部错误、accept/bind 失败 |

约定：

- 第二个参数是**模块名（小写-连字符）**，与中间件 `name()` 一致；
- 消息里带可定位上下文（路径、rid、peer）；
- 测试里统一 `set_level(Level::Error)` 静音。

启动日志会报出真实生效的参数，例如：

```text
已启动 http://127.0.0.1:8099（工作线程 8，每端点套接字 1，backlog 1024，
报体上限 2097152B，头部上限 32768B，连接上限 50000，
单连接请求上限 1000，空闲 1m5s）
```

TOML 侧：

```toml
[log]
level = "info"
```

---

## 5. 访问日志（nginx 口径）

feature `access-log`，对标 `log_format` / `access_log`：

- 格式可配，变量与 nginx 同名（`$remote_addr` / `$request` / `$status` /
  `$body_bytes_sent` / `$http_*` / `$request_time` …）；
- sink 支持 **stdout 与文件**；
- 变量求值走 `xorevia-vars`（始终编译，不需要额外 feature）。

具体键名见[配置项参考](../reference/config-keys)。

---

## 6. 请求耗时与慢请求

feature `trace`，`TraceLog`：

```rust
use xorevia::middleware::trace::TraceLog;

App::new().use_middleware(TraceLog::new())
```

- 超过阈值发 **Warn** 级慢请求日志（阈值由 `AssemblyConfig::trace_slow_after` 或 TOML 配）；
- 与 `metrics` 联动时记录耗时直方图。

**RequestId 贯穿**：`RequestIdValue` 住在 `xorevia-core::context`（跨层共享类型），
日志、指标、错误响应都带同一个 rid，便于把一条请求的各处记录串起来。

---

## 7. 优雅关闭的可观测性

`Shutdown` 状态机在排空期间：

- `/api/ready` 反映就绪状态变化；
- 排空统计以 **Info** 级日志输出；
- 残留任务被 abort 时发 **Warn**；
- WS / SSE 长连接目前是**一律不复用**的分层排空策略（已登记的取舍）。

`shutdown_timeout` 决定排空窗口；`--stop-timeout`（容器/systemd）必须**大于**它，
否则在途请求会被外部强杀。

---

## 8. 压测与基准

仓库自带裸 socket 工具，**不需要 oha/wrk**：

```bash
cd src
cargo build --release -p xorevia-app-atlas --examples
./target/release/examples/bench_server.exe --addr 127.0.0.1:8099
./target/release/examples/loadgen.exe --url http://127.0.0.1:8099/json -c 64 -d 10 --warmup 2
./target/release/examples/loadgen.exe --url http://127.0.0.1:8099/ -c 64 -d 10 --header "Accept-Encoding: gzip"
```

- **测上限要用不带限流的装配**（`bench_server`）：全栈 demo 的
  `RateLimit::per_ip(120, 40)` 会让结果变成"限流阈值"而不是内核上限；
- 要看治理链代价就加 `--governed` 跑同参数对照；
- `--header` 可重复，用来分别测 identity 与 gzip。

**内核基准只认同轮对照**：本机跨轮波动可达 ±25%（Windows 频率调度 + 后台活动），
"优化有没有效"必须由**同一次运行里两条用例之比**说话。

已知量级：静态路径仍是 syscall 密集，比纯内存响应慢近一个数量级（约 5.3k vs 43k req/s）——
每请求 2 次 `canonicalize` + 1 次 `metadata` + 预压缩变体探测，命中内存缓存也免不了。

---

## 相关页面

- [治理](governance) —— 限流与熔断的指标来源
- [配置项参考](../reference/config-keys)
- [构建与部署](../reference/build-deploy) —— 探针与停机超时配合
- [贡献指南](../contributing/guide) —— 指标测试的串行纪律