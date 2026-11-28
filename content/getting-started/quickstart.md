---
title: 快速开始
description: 三条路径把 Xorevia 跑起来——直接跑独立版二进制、写一份 config.toml、或用 Rust 装配自己的 App。
section: getting-started
order: 3
---

# 快速开始

Xorevia 有三种上手方式，按"你想改多少东西"递增：

| 路径 | 你要写什么 | 适合 |
|------|-----------|------|
| [A. 跑独立版](#a-跑独立版二进制) | 一份 `config.toml`（可选） | 当 nginx 用：静态托管、反代、TLS、治理 |
| [B. 读 nginx.conf](#b-直接读-nginxconf) | 你现有的 `nginx.conf` | 从 nginx 迁移，先跑起来再逐步调 |
| [C. Rust 装配](#c-用-rust-装配自己的-app) | 一个 `main.rs` | 把 Xorevia 当框架，写自己的业务 |

**所有 cargo 命令都在 `src/` 下执行**——那是 Cargo 工作区根，仓库根只放文档。

---

## A. 跑独立版二进制

```bash
cd src
cargo run
```

默认发行版是 `xorevia-app-atlas`（根清单 `default-members = ["apps/app-atlas"]`），
**默认纯 API**，监听 `127.0.0.1:8080`。

```bash
curl http://127.0.0.1:8080/api/health
curl http://127.0.0.1:8080/api/info
```

`/api/info` 会告诉你**这个二进制实际编进了哪些能力**——它只宣告真正生效的东西，
每个扩展条目的 `wired` 字段由对应 feature 推导，不是写死的清单。

未匹配的路径一律 **404 JSON**，不会被 SPA 壳页吞成 200。

### 打开前端与运维面板

同一个二进制，写一份 `config.toml` 就变成托管形态：

```toml
[static]
enabled = true          # 把 src/frontend/web/ 挂到 /

[panel]
enabled = true          # 挂 /api/panel/**
```

```bash
cargo run -- --config config.toml
cargo run -- --config config.toml --check    # 只校验配置，不启动
```

完整可注释的样例在 `src/apps/app-atlas/config.example.toml`。

> ⚠️ **面板仅回环可达，且没有令牌鉴权。** `PanelGuard` 只看**直连 socket 对端**是否回环，
> 故意忽略 `X-Forwarded-For`，并在**解码后**的路径上判前缀（`/api/%70anel/**` 仍然是面板）。
> 同机反代看起来仍是回环，所以**绝不要把面板代理到公网**。
> 绑非回环地址前务必 `[panel] enabled = false`。

### 配置读取的纪律

独立版是**唯一**允许读配置文件的 crate（"像 nginx 一样起进程"的二进制不能要求运维重新编译）。
它的读取器：

- 把每个键映射到**既有真实旋钮**（`ServerConfig` / `Runtime` / `TlsConfig` / `AssemblyConfig`），不新增第二套语义；
- **拒绝未知键**（像 nginx 一样）；
- **拒绝解析不了的时长**，而不是猜一个默认值；
- 某节需要的 feature 没编进来时**在启动期报错**——静默忽略会重新造出假开关。

---

## B. 直接读 nginx.conf

独立版内置 `nginx.conf` 解析器，把指令映射到既有旋钮：

```bash
cargo run -- --config /etc/nginx/nginx.conf
```

支持面与逐条映射见[迁移指南](../migration/nginx-to-xorevia)。
解析器**不做"解析了但不生效"的假开关**：认不出的指令会明确报错，而不是静默跳过。

---

## C. 用 Rust 装配自己的 App

业务代码只写 `use xorevia::prelude::*`。下面这段来自门面 `xorevia` 的 crate 文档，是可编译的：

```rust
use xorevia::prelude::*;
use xorevia::middleware::trace::TraceLog;

async fn health() -> Json<serde_json::Value> {
    Json(serde_json::json!({ "status": "ok" }))
}

fn main() {
    Runtime::new().worker_threads(8).run(async {
        App::new()
            .configure(|c| c.max_body_bytes = 4 * 1024 * 1024)
            .use_middleware(TraceLog::new())
            .get("/api/health", health)
            .serve_dir("web", "/")
            .listen_str("127.0.0.1:8080")
            .unwrap()
            .run()
            .await
            .unwrap();
    });
}
```

### 三个高频坑

1. **`ServeDir::dir(url_prefix, path)` 前缀在前。** 写反的表现是"静态全 404"。
2. **先注册的中间件在外层。** `CatchPanic` 必须在最外层才能做每请求隔离；
   业务鉴权闸门要在治理中间件之后、`mount` 之前注册，这样"未命中业务路由"的请求也会经过校验。
3. **`panic = "unwind"` 不能改。** `CatchPanic` 依赖它；换成 `abort` 会挂 7 个测试。

### 选预设包

| 包 | 含什么 |
|----|--------|
| `xorevia-lite` | 协议内核 + 运行时 + 路由 + 处理器 + 中间件链，其余能力按需 opt-in |
| `xorevia-standard` | 常用能力集合 |
| `xorevia-full` | 一键全开 |

三者都是 `pub use xorevia::*`，所以**业务代码路径不变**。
两个发行版通过 `xorevia-app-shared` 依赖 `xorevia-lite`，但依赖键改名成 `xorevia`：

```toml
xorevia = { package = "xorevia-lite", path = "../../crates/xorevia-lite", default-features = false }
```

feature 全表见 [feature 参考](../reference/features)。

---

## 验证你装好了

```bash
cd src

cargo check --workspace          # 最快反馈
cargo test --workspace           # 必须全绿且零警告
```

裸跑 `cargo test` **只测独立版**（`default-members`）。全工作区验证必须显式加 `--workspace`。

想看吞吐上限，用仓库自带的裸 socket 工具（不需要 oha/wrk）：

```bash
cargo build --release -p xorevia-app-atlas --examples
./target/release/examples/bench_server.exe --addr 127.0.0.1:8081
./target/release/examples/loadgen.exe --url http://127.0.0.1:8081/json -c 64 -d 10 --warmup 2
```

**测上限要用不带限流的装配**（`bench_server`）：全栈 demo 的 `RateLimit::per_ip(120, 40)`
会让压测结果变成"限流阈值"，而不是内核上限。

---

## 下一步

- [配置项全表](../reference/config-keys) —— 每个 `ServerConfig` 字段、`ServeDir` builder、中间件参数、TOML 键
- [静态资源托管](../guide/static-files) —— 缓存、压缩、Range、SPA、路径穿越防护
- [反向代理](../guide/reverse-proxy) —— 负载均衡、重试、头处理
- [TLS](../guide/tls) —— SNI、mTLS、证书链
- [治理](../guide/governance) —— 限流、熔断、并发闸门、超时
- [从 nginx 迁移](../migration/nginx-to-xorevia) —— 指令逐条映射与 9 个场景配方
- [贡献指南](../contributing/guide) —— 红线、约定、验证流程