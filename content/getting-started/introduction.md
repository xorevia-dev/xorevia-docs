---
title: Xorevia 是什么
description: 定位、设计取舍、能力分层与适用场景——先搞清楚它是什么、不是什么。
section: getting-started
order: 1
---

# Xorevia 是什么

Xorevia 是一个**手写 HTTP/1.1 内核**的高性能 Rust Web 框架，同时提供：

- 一个**可以直接当 nginx 用**的二进制（静态托管、反向代理、TLS、限流熔断、运维面板）；
- 一套**可直接开发的业务骨架**（路由 / 中间件 / 状态 / 模型 / 服务分层）；
- 一个**前端静态产物落位目录**（Next.js 静态导出 → 由框架自己托管）；
- **四语言客户端 SDK**（Node/TS、Python、Go、C++），全部零运行时依赖。

它按 nginx 的模块分层对齐能力：核心 / 标准模块 / `--with-*` 可选模块 / 动态模块包，
对应到 Cargo 的 **62 个能力 feature** 与三个预设包。

---

## 1. 三条设计红线

这三条决定了 Xorevia 与大多数 Rust Web 框架的差别。

### 1.1 协议层零第三方 HTTP 依赖

HTTP/1.1 的解析与序列化全部自研。**永远不引入** `hyper` / `axum` / `http` / `httparse` / `tower`。

非可选依赖只有 `tokio` `bytes` `memchr` `serde` `serde_json`，加上 `xorevia-rt` 的 `socket2`
（因为 `ServerConfig::backlog` 必须在**每条**绑定路径上真实生效，std 做不到指定 backlog）。

HTTP/2（帧层 + HPACK + Huffman + 流状态机）与 HTTP/3（QUIC 传输 + QPACK + TLS 1.3）同样自建。
`xorevia-h3` 甚至**零外部依赖**——连 quinn 都去掉了。

### 1.2 禁止 `unsafe`

工作区根 `[workspace.lints.rust] unsafe_code = "forbid"`，每个 crate 继承。
遇到借用检查器过不去的地方，重新设计，而不是加 `unsafe`。

### 1.3 不做假开关

**每个 feature / Builder 方法 / 公开声明都必须绑定真实宿主实现。**
做不到就删掉这个控制，并把缺口登记在文档里；未实现的路径必须**返回错误而不是成功**。

这条不是口号，是删出来的：`hot-reload`、`tls-reload`、`precompress`、`minimal` 四个零实现的
feature 已被删除（`gzip` / `brotli-algo` 后来做实后重新引入，现在真正裁剪编译进来的编解码器集合）。

一个 feature 必须**至少有一个 `#[cfg]` 判定点**，且打开后**客户端能观察到差别**，才允许存在。
"能写进 `[features]`"不等于"有用"——Cargo 只要名字存在就能编，`--features xxx` 会成功，
于是空别名可以活很久，还在 `/api/info` 里对外宣告。

---

## 2. 能力分层

```text
xorevia（门面：App 装配 + prelude + feature 转发 + 全部 e2e 与基准）
  ├── xorevia-lite      最小内核：协议 + 运行时 + 路由 + 处理器 + 中间件链
  ├── xorevia-standard  常用能力集合
  └── xorevia-full      一键全开
        ↓
  59 个组件/能力 crate（xorevia-rt / xorevia-static / xorevia-proxy / xorevia-tls / …）
        ↓
  xorevia-core（报文内核 + 跨层共享类型）
```

依赖方向**单向、组件之间不成环**。两个平级 crate 都需要的类型一律下沉到
`xorevia-core::context`（`BoxFuture` / `PeerInfo` / `TlsEstablished` / `RequestIdValue`）。

三个预设包都是 `pub use xorevia::*`，所以**业务代码路径不变**：永远只写 `use xorevia::prelude::*`。

| 你想要 | 选 |
|--------|-----|
| 最小体积、只跑自己的 handler | `xorevia-lite` + `default-features = false`，按需 opt-in |
| 常规 Web 服务 | `xorevia-standard` |
| 对齐 nginx 的完整能力面 | `xorevia-full` |
| 当 nginx 用（不想写 Rust） | `xorevia-app-atlas` 二进制 + `config.toml` 或 `nginx.conf` |
| 嵌进已有进程（桌面 / Tauri / 另一个服务） | `xorevia-app-lyra` |

完整 feature 表见 [feature 参考](../reference/features)。

---

## 3. 两个发行版，一份业务代码

| crate | 谁持有进程 | 形态 |
|-------|-----------|------|
| `app-atlas` | 自己的 `main.rs` | 单二进制，像 nginx 一样起进程；默认纯 API |
| `app-lyra` | **宿主** | 库，无 bin、无 runtime、无信号处理；交出装配好的 `App` |
| `app-shared` | — | 两个发行版共享的装配与业务代码，**只此一份** |

为什么要有共享层：如果每个发行版各写一份 `build()`，很快就会出现
"改一个接口要改三处，漏一处就测试跑的是 A、生产跑的是 B"，
或者中间件顺序在某个版本里被无意调换。

所以路由、中间件、状态、模型、服务全部住在 `app-shared`，发行版只决定"进程长什么样"。

`app-lyra` 的典型用法（宿主已有 runtime）：

```rust
let app = xorevia_app_lyra::app_with_addr("127.0.0.1:8080")?;
let shutdown = app.shutdown();   // 宿主自己决定何时优雅关闭
tokio::spawn(app.run());
```

需要自定义静态根或关掉面板时用 `build_with`：

```rust
use xorevia_app_lyra::{AppState, AssemblyConfig, StaticMode, build_with};

let app = build_with(
    AppState::new(),
    StaticMode::Enabled { root: Some("./out".into()) },
    "my-host",
    &AssemblyConfig { panel_enabled: Some(false), mcp_enabled: Some(false), ..Default::default() },
);
```

> ⚠️ 内嵌到对外服务时**务必关掉面板**：`/api/panel/**` 只有回环闸门、没有令牌鉴权，
> 而同机反代的直连对端仍是回环，闸门会放行。

---

## 4. 路由约定

| 路径 | 归属 |
|------|------|
| `/` | 前端静态资源（含 SPA 回退） |
| `/api/**` | 后端业务 |
| `/api/panel/**` | 运维面板，**仅回环直连对端可达**，非回环一律 403 |
| `/api/mcp` | AI MCP 服务端（Streamable HTTP），同样回环限定 |

默认监听 `127.0.0.1:8080`（两个发行版都是回环）。

前后端同域时 `exclude_prefix("/api")` 是**强制**的：
未匹配的 API 路径必须返回 404 JSON，而不是被 SPA 壳页吞成 200。

---

## 5. 适合与不适合

**适合**

- 想要一个自包含、可裁剪、依赖面极小的 Rust HTTP 服务；
- 从 nginx 迁移静态托管 / 反向代理 / TLS / 治理配置，且希望配置语义保持一致；
- 需要把 HTTP 服务嵌进已有进程，不想再养一套 runtime 与信号处理；
- 需要 HTTP/2、HTTP/3、邮件代理（POP3/IMAP/SMTP）、四层代理（TCP/UDP）在同一套代码里。

**不适合 / 请注意**

- 需要 nginx Plus 或重 C 绑定模块（`keyval`/`db`、`zone_sync`、`auth_jwt`、`oidc`、
  `hls`/`f4f`、`xslt`/`perl` 等）：这些与依赖红线直接冲突，是**故意不做**，不是遗漏。
- 需要热更新配置：`ServerConfig` 在启动期被 `Arc::new` 冻结，改配置就是重启。
  `hot-reload` / `tls-reload` 这类零实现开关已删除，做实的前置改造清单登记在文档里。
- 需要把运维面板暴露到公网：当前没有令牌层，**不要这么做**。

---

## 6. 诚实的缺口

Xorevia 的文档把"没做"和"做了但不同"分开登记：

- **nginx 对齐矩阵**分三档：等价 / 部分 / 缺失，逐条列出；
- **已知缺陷与边界**记录设计取舍与历史故障库，例如：
  - `limit_req` 默认用**令牌桶**，但 `leaky_bucket()` 可切到 nginx 的精确漏桶算法；
    `nodelay` / `delay=N` / 拒绝码都可配。**限流 zone 不跨进程共享**，多进程部署时各算各的；
  - `limit_conn` 数的是**在途请求**而非 TCP 连接，且在响应生成时释放许可而不是 socket 关闭时；
  - HTTP/3 默认不编入（同 nginx 的 `--with-http_v3_module`），0-RTT / 连接迁移 / Retry / DATAGRAM 仍是缺口；
  - `location @named`（命名 location）没有实现——本仓没有内部重定向栈。

判断"这是 bug 还是设计"时，先查这些登记，再决定要不要改。

---

## 下一步

- [安装与构建](installation)
- [快速开始](quickstart)
- [从 nginx 迁移](../migration/nginx-to-xorevia)
- [贡献指南](../contributing/guide)