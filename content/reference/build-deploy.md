---
title: 构建与部署
description: 构建命令矩阵、profile、feature 裁剪构建、Windows/Linux 部署、systemd、反向代理与 TLS 上线。
section: reference
order: 2
---

# 09 · 构建与部署

> 下表命令一律在 **Cargo workspace 根 `src/`** 执行（仓库根只有 README/LICENSE/VERSION 与 `docs/`、`logs/`）；
> 若在仓库根，加 `--manifest-path src/Cargo.toml`。

## 1. Build command matrix

| Goal | Command | Notes |
|------|------|------|
| Dev run (default: standalone) | `cargo run`（等价 `cargo run --bin xorevia`） | pure API, no static hosting; root `default-members` points here |
| Dev run (web-managed form) | `cargo run` + `config.toml`（`[static] enabled = true`） | dev profile, seconds of increment; serves panel + frontend (merged into the default distribution, 2026-11-11) |
| Standalone config | `xorevia [--config <path>] [--check]` | reads `config.toml` from the working dir if present (missing = all defaults); `--check` validates without starting; schema in [08 §8](/reference/config-keys), template at `src/apps/app-atlas/config.example.toml` |
| Check (no artifacts) | `cargo check --workspace` | fastest feedback |
| Release build | `cargo build --release --workspace` | fat LTO + `codegen-units=1`, ~1.5–4 min full; bare `cargo build --release` builds only the default atlas distribution |
| Framework only | `cargo build -p xorevia --release` | library, no artifact; compile check |
| Bench | `cargo bench -p xorevia --bench http_kernel` | uses `[profile.bench]` (inherits release + debug symbols) |
| Full tests | `cargo test --workspace` | unit + e2e + doc (1114 passed / 8 ignored, measured 2026-10-27) |
| Trimmed build | `cargo build -p xorevia-app-atlas --no-default-features --release` | kernel-only demo (smallest size/deps) |
| Single capability | `cargo build -p xorevia-app-atlas --no-default-features --features static-engine,trace --release` | combined trimming |
| All capabilities | `cargo build -p xorevia --features full` | the 12 `default` items + `circuit-breaker` + `multipart` + `access-path` + `access-dynamic` + `proxy` + `headers` + `realip` + `limit-conn` + `geo` + `error-page` + `access-log` + `vhost` + `basic-auth` + `gunzip` + `charset` + `split-clients` + `browser` + `secure-link` + `empty-gif` + `addition` + `sub-filter` + `mirror` + `auth-request` (`access` / `proxy-tls-upstream` implied), **37 capability features** total |
| Preset packages | `cargo build -p xorevia-standard --release` / `-p xorevia-full` | the three integration packages are three feature presets (14 §2) |
| Frontend build | `cd src/frontend/web-src/xorevia-web && npm install && npm run build` | Next static export into `out/`; copy `out/` contents into `src/frontend/web/` **by hand** (see 15 §4.1; leftover cleanup in 13 C-34) |

⚠️ **There is exactly one way to trim: `default-features = false`.** The `minimal` feature no longer
exists (it used to be an empty alias — `--features minimal` actually produced full functionality), and the
five fake switches `hot-reload` / `tls-reload` / `precompress` / `gzip` / `brotli-algo` were deleted along
with it; writing them in a command makes Cargo fail with `Feature '...' does not exist`.
The current feature list and "what you lose when off" is in [08 §5.1](/reference/config-keys).

Artifacts (per distribution): `target/release/xorevia[.exe]` (standalone, **default**),
`target/release/xorevia-server[.exe]` (web-managed, optional); the embeddable build is a library with no artifact.
The semantic differences between the two distributions are in 15 §1.

### 1.1 Frontend pipeline (source → artifacts)

```text
src/frontend/web-src/xorevia-web/ (Next.js 16 source)
  └─ npm run build → src/frontend/web-src/xorevia-web/out/ (static export)
       └─ manual copy → src/frontend/web/ (the static engine's mount dir; artifacts only are committed)
```

Note: `/api/panel` is **unreachable** on the `npm run dev` port (next.config.ts is a pure static-export
config with no dev proxy). To integrate against the panel, run `xorevia-server` directly and use
`http://127.0.0.1:8080/`. Read the security posture in 15 §5 before
deploying the panel (loopback-only since 2026-10-21; there is no token layer, so never proxy
`/api/panel` to the internet — use an SSH tunnel).

## 2. profile 说明（根 `Cargo.toml`）

```toml
[profile.release]
opt-level = 3
lto = "fat"            # 跨 crate 内联；编译时间换吞吐
codegen-units = 1      # 单编译单元，利于内联（并行度下降，编译变慢）
panic = "unwind"       # ★ 不要改成 abort：CatchPanic 依赖 unwind 做请求级隔离
strip = "debuginfo"
debug = 1

[profile.bench]
inherits = "release"
debug = true
strip = false
```

⚠️ `panic = "unwind"` 是功能依赖而非风格选择：改成 `abort` 后 `CatchPanic` 失效，
一个 Handler panic 会直接带走进程（`catch_panic` 的 7 个测试会失败）。

## 3. 部署形态

### 3.1 Linux（systemd）

```ini
# /etc/systemd/system/xorevia-server.service
[Unit]
Description=Xorevia 业务服务器（xorevia-server）
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=xorevia
Group=xorevia
WorkingDirectory=/opt/xorevia-server
ExecStart=/opt/xorevia-server/xorevia-server
Environment=RUST_LOG=info
Restart=on-failure
RestartSec=2

# 优雅关闭：SIGTERM 触发 Shutdown::wait_signal → 排空
KillSignal=SIGTERM
# 必须 > ServerConfig::shutdown_timeout（默认 15s），否则排空未完就被 SIGKILL
TimeoutStopSec=25
TimeoutStartSec=10

# 资源与沙箱
LimitNOFILE=65535
NoNewPrivileges=true
ProtectSystem=full
ReadWritePaths=/opt/xorevia-server
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

部署布局（**静态目录解析是硬要求**）：

```text
/opt/xorevia-server/
├── xorevia-server
└── web/                 # 前端构建产物
```

> demo 里 `xorevia_app::web_dir()` 基于 `CARGO_MANIFEST_DIR/../../src/frontend/web`（编译期常量），
> 独立部署到别的机器/路径时必须改成显式路径：在 `src/apps/app-shared/src/lib.rs` 里把
> `ServeDir::new().dir("/", web_dir())` 换成 `.dir("/", "/opt/xorevia-server/web")`，
> 或改为读环境变量（属于"新增配置"，见 11 Recipe 12）。

### 3.2 Docker（多阶段）

```dockerfile
FROM rust:1.97-slim AS build
WORKDIR /repo
COPY . .
# workspace 根在 src/，仓库根只有文档
RUN cargo build --release --manifest-path src/Cargo.toml -p xorevia-app-atlas

FROM debian:bookworm-slim
RUN useradd -r -u 10001 xorevia
WORKDIR /opt/xorevia-server
COPY --from=build /repo/src/target/release/xorevia ./xorevia-server
COPY src/frontend/web ./web                   # 前端产物随镜像发布
USER xorevia
EXPOSE 8080
STOPSIGNAL SIGTERM                   # 触发排空；--stop-timeout 要 > shutdown_timeout
HEALTHCHECK --interval=10s --timeout=2s CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1
CMD ["./xorevia-server"]
```

### 3.3 Windows

- 直接运行 `xorevia-server.exe`（工作目录需能解析到 `src/frontend/web/`）。
- 作为服务：`nssm`/WinSW 包装，停止信号走控制台 `Ctrl+C`（框架监听 `tokio::signal::ctrl_c()`，全平台一致）。
- Windows 无 `SO_REUSEPORT`：**`listeners > 1` 现在会在绑定阶段直接报错**（本轮改动，过去是"静默按 1 处理"，
  等于骗运维以为多进程共享监听已经生效）。非 Unix 就用单 accept loop + 多 worker：`listeners = 1`，
  靠 `worker_threads` 扩展（功能等价，性能略异）。`backlog` 在 Windows 上同样经 `socket2` 真实生效。
- Windows 的 `SO_REUSEADDR` 语义允许地址劫持，故框架**故意不设**该选项（`xorevia-rt::bind_sockets` 的 `#[cfg(unix)]`）。

## 4. 反向代理（Nginx 示例）

```nginx
upstream xorevia { server 127.0.0.1:8080; keepalive 64; }

server {
    listen 443 ssl http2;
    server_name example.com;

    # 上游空闲超时必须小于服务端的 keepalive_idle（默认 65s）
    location / {
        proxy_pass http://xorevia;
        proxy_http_version 1.1;
        proxy_set_header Connection        "";
        proxy_set_header Host              $host;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout  75s;
    }

    # WebSocket：不要关缓冲，必须透传 Upgrade/Connection
    location /api/ws {
        proxy_pass http://xorevia;
        proxy_http_version 1.1;
        proxy_set_header Upgrade    $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_read_timeout 3600s;
    }

    # SSE：必须关缓冲，否则事件被攒住
    location /api/events {
        proxy_pass http://xorevia;
        proxy_http_version 1.1;
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 3600s;
    }
}
```

**必做的两件事**：
1. 只有反代可信时才在 `build()` 里设 `c.trust_proxy = true`；否则 `client_ip()` 会取客户端伪造的
   `X-Forwarded-For`，限流与审计全部失效（`Request::client_ip` 的默认策略就是"绝不信任"）。
2. 反代的上游空闲超时 < `keepalive_idle`，避免"上游已关、下游还在发"造成 502。

## 5. TLS

```rust
// src/apps/app-shared/src/lib.rs::build() 末尾
let app = app
    .tls(xorevia::TlsConfig::from_files("certs/fullchain.pem", "certs/privkey.pem")?)
    .listen_tls(("0.0.0.0", 8443).into());
```

- 库：`rustls`（ring provider，TLS1.2/1.3；TLS1.2 要显式 `allow_tls12()`，默认只 1.3）。
  ALPN 只宣告 `http/1.1`（`xorevia-h2` 尚未接线，所以**没有 h2**，前面挂 Nginx/Caddy 做 h2）。
  过去那个 `Alpn::Http11AndH2` 变体已删除：`xorevia-rt` 没有 ALPN 分派，"宣告 h2 却只回 1.1 报文"属于对外撒谎。
- 多域名：`TlsConfig::add_sni(name, cert_pem, key_pem)?`（按 SNI 选服务器证书，返回 `Result`）。
- mTLS：`TlsConfig::with_client_ca(&[ca_pem…])`。**与 `add_sni()` 可以同时用**：鉴权判定点收在
  `server_config()` 里只决定一次，明文与 SNI 两条路径吃同一个结果
  （历史缺陷正是 SNI 分支重建配置时用 `with_no_client_auth()` 收尾，把 mTLS 静默关掉）。
  钉住它的是 `xorevia-tls::mtls_tests` 的真握手 + `tls_e2e::mtls_is_enforced_when_sni_is_configured`。
- **证书轮换：本项目没有任何热更新能力，只能重启进程。** `hot-reload` / `tls-reload` 两个 feature
  连同 `notify` 依赖已在 2026-10-17 删除——它们从来没有一个 `#[cfg]` 判定点，"开了"也不会监听文件替换
  （见 14 §6.1、13 C-28）。运维口径：
  1. 换证书文件 → `systemctl restart xorevia-server`（或 WinSW/nssm 重启）。**先写好新文件再重启**，
     不要在进程还在读的时候原地覆盖半成品。
  2. 想减少中断就用**优雅关闭 + 重叠启动**：`KillSignal=SIGTERM` 触发排空
     （`shutdown_timeout` 默认 15s，`TimeoutStopSec` 必须更大，见 §3.1），新进程用不同端口起来、
     健康检查通过后由 LB 切流，再停旧进程；或者两台实例轮转（`reuseport` 只能多进程共享**同一**监听地址，
     不能用来做二进制热升级）。
  3. ACME/自动续期工具（certbot 一类）只负责落盘与触发重启，框架不提供"配置文件里改路径"的通路
     （本项目禁止配置文件）。
  4. 做实热更新的前置改造顺序（`ServerConfig` 原子替换、`Server::run` 不消费 `self`、每连接取快照、
     先校验后替换、acceptor 原子替换并保留旧证书给在途握手、失败保留旧配置并计数、一条"不重启就生效"的
     端到端用例）记在 13 §A 与 14 §6.3，**做之前不要在任何文档/`/api/info` 里宣告这个能力**。
- 强制跳转：`use_middleware(RedirectHttps::builder().host("example.com").into_layer())`（feature `tls`）。
- HSTS：`SecureHeaders::builder().hsts("max-age=31536000; includeSubDomains")` —— **仅在 TLS 连接上**下发（`is_secure()`）。
- 明文打到 TLS 端口不会被应答（`tls_e2e::plaintext_on_tls_port_is_not_answered`）；证书必须是 DER，
  `from_files`/`from_pem` 会把 PEM 链解成 DER（`xorevia-tls` 的 `pem_splitter_decodes_chain_to_der`）。

## 6. 观测接入

| 项 | 做法 |
|----|------|
| 日志 | 输出到 stdout/stderr（`journald`/容器采集）；级别 `set_level(Level::Info)`，排障改 `Debug` |
| 存活探针 | `GET /api/health`（Draining 时仍 200，避免"关闭过程中被判死"） |
| 就绪探针 | `GET /api/ready`（Draining → 503，LB 自动摘流） |
| 指标 | `GET /api/_metrics?format=prometheus`（`xorevia_*` 指标，见 05 §14） |
| 抓取配置 | `scrape_interval: 15s`；关注 `rate(xorevia_requests_total[1m])`、`xorevia_request_duration_bucket`、`xorevia_rate_limited_total`、`xorevia_rejected_connections_total` |
| 自述 | `GET /api/info`（路由/中间件/关键配置/features/uptime）—— 排障第一步 |

## 7. 压测与调优

```powershell
# 自带工具（裸 TcpStream，零新增依赖；不必再装 oha/wrk）
cargo build --release -p xorevia-app-atlas --examples

# 上限：不带限流的最小装配（demo 全栈带 per_ip(120,40)，压上来只会测限流阈值）
./target/release/examples/bench_server.exe --addr 127.0.0.1:8081
./target/release/examples/bench_server.exe --addr 127.0.0.1:8082 --governed   # 叠 trace+压缩中间件
./target/release/examples/loadgen.exe --url http://127.0.0.1:8081/json -c 64 -d 10 --warmup 2
./target/release/examples/loadgen.exe --url http://127.0.0.1:8082/text -c 64 -d 10 --header "Accept-Encoding: gzip"
./target/release/examples/loadgen.exe --url http://127.0.0.1:8081/      -c 64 -d 10 --header "Accept-Encoding: gzip"   # 静态动态压缩

# 全栈装配（含限流）：稳态延迟要压到阈值以下，否则只会拿到 429
./target/release/xorevia-server.exe
./target/release/examples/loadgen.exe --url http://127.0.0.1:8080/api/health -c 4 -d 8 --rps 40
```

`loadgen` 的 `--header "K: V"` **可以重复给**（多条各加一行，全部原样写进请求头），
所以上面两行压缩口径要显式声明 `Accept-Encoding`：不带该头时它只发 `Accept: */*`，
服务端按 `identity` 应答（这正是"压缩有没有代价"要分开压两遍的原因）。
`/text` 那行必须打 **8082（`--governed`）**：动态响应的 `Compression` 中间件只在治理链上挂；
而静态资源那行走静态引擎自己的 `negotiate_dynamic`，8081 就会压——前提是门面 `compress` 已把能力
转发进 `xorevia-static`（本轮修复前，静态侧从来没压过，压出来的数字是 identity 的）。

`loadgen` 还会识别响应里的 `Connection: close`：服务端达到
`max_keepalive_requests`（默认 **1000**）会在最后一条响应上带这个头，属于正常协议行为，
工具**静默换连接并单独计数**（输出里的"换连接 N 次"），不记成 error。
把它误判成故障会让每 1 000 条请求掺一次错误、污染所有已发布吞吐数字。
其余开关：`--no-keepalive`（每请求新建连接，测 accept 路径）、`--rps`（限速看稳态延迟）、
`--warmup`、`--method`、`--body`。外部工具仍然可用：`oha -z 30s -t 8 -c 200 http://127.0.0.1:8081/json`。

已实测数字（同一次会话、127.0.0.1；本轮按 `max_keepalive_requests` 生效后的口径重测）见
[README 端到端吞吐实测](/)。

观察点与调优顺序：

1. `GET /api/info` 确认 `worker_threads`、`listeners`、各上限符合预期。
2. 吞吐是否随 `worker_threads` 近线性 → 不涨则看 `listeners`（Linux 单 accept loop 瓶颈）、
   `MaxConcurrency` 是否卡住、业务是否有全局锁。
3. `/api/_metrics`：`p99` 高 → 看 `rate_limited`、`rejected`、`in_flight`；
   静态 `from_memory == served` 才算命中 LRU（否则调 `memory_cache` / `max_memory_file`）。
4. 延迟敏感场景调小 `event_interval`；吞吐优先调大。
5. 大响应/下载：`write_timeout` 是整次写出预算，必要时放大或用 Range 分片。
6. 反代后 429 异常 → `trust_proxy` 未开导致所有请求共享一个桶。

## 8. 发布检查单

- [ ] `cargo test --workspace` 全绿且**无 warning**（默认 **1186** 通过 / `--all-features` **1203**；两种口径均 0 failed、8 个 ignored doc-test，2026-11-07 实测）
- [ ] `cargo check --workspace --all-targets` 0 error 0 warning
- [ ] feature 矩阵 57 条全绿（10 §5），三条 ★ 组合尤其要看：`static-engine` 单开、`static-engine,compress`（转发链）、`tls` 单开
- [ ] `/api/info` 的 `features[]` 里**没有**已删除的假开关名字，`extensions[]` 恰好两项（`xorevia-h2` / `xorevia-h3`）且逐条 `wired: false` + 原因
- [ ] `cargo build --release` 无 warning
- [ ] 目标机器上 `src/frontend/web/` 可被解析（或已改成显式路径）
- [ ] `shutdown_timeout` < `TimeoutStopSec` / `--stop-timeout`
- [ ] 反代场景已决定 `trust_proxy`
- [ ] 探针指向 `/api/health`（存活）与 `/api/ready`（就绪）
- [ ] 需要 HTTPS 时证书路径正确、`RedirectHttps` 已挂，且**换证书的运维动作是重启**（本项目无热更新，见 §5）
- [ ] 若改了 HTTP 语义：05 与 13 已同步更新；若动了"能力/开关"这条线，14 也要同步

## 8.1 crates.io release (framework crates only)

**What is publishable.** The 26 framework crates under `src/crates/` (from `xorevia-core` up through
`xorevia-lite` / `xorevia-standard` / `xorevia-full`). The four business crates — `app`, `app-shared`,
`app-atlas`, `app-lyra` — keep `publish = false`: they are runnable applications / an assembly
reference, not reusable libraries.

**Metadata every crate carries** (mostly via `[workspace.package]`, `readme` per crate because directory
depth differs):

| Field | Source | Note |
|---|---|---|
| `version` / `edition` / `rust-version` / `license` / `authors` | `[workspace.package]` | inherited with `.workspace = true` |
| `keywords` / `categories` | `[workspace.package]` | inherited; `repository` intentionally left empty until a public remote exists |
| `description` | each crate | already written per crate (Chinese), crates.io shows it verbatim |
| `readme` | each crate: `../../README.md` | **must be per-crate**: `src/crates/*` sit two levels deep, so a single workspace value cannot resolve for every crate |
| `LICENSE` | copied into every crate dir | cargo only packs a license file that lives **inside** the package; the root `LICENSE` alone does not ship |

**Publish order** (dependency topology; each must be live on crates.io before the next):

```text
 1 xorevia-core         8 xorevia-router      15 xorevia-compress    22 xorevia-ws
 2 xorevia-h2           9 xorevia-sse         16 xorevia-cors        23 xorevia        (facade)
 3 xorevia-h3          10 xorevia-telemetry   17 xorevia-guard       24 xorevia-lite
 4 xorevia-handler     11 xorevia-tls         18 xorevia-ratelimit   25 xorevia-standard
 5 xorevia-middleware  12 xorevia-trace       19 xorevia-rt          26 xorevia-full
 6 xorevia-multipart   13 xorevia-acl         20 xorevia-secure
 7 xorevia-proxy       14 xorevia-breaker     21 xorevia-static
```

**Verify before publishing** (no network, no upload):

```powershell
cargo package -p <crate> --list --allow-dirty   # every crate must exit 0
cargo package -p xorevia-core --allow-dirty        # full check incl. compiling the .crate
```

Expected warning is only `manifest has no documentation, homepage or repository` (because `repository` is
blank by choice); anything else is a real blocker.

**Publishing** (`--dry-run` first, then for real in the order above):

```powershell
cargo publish -p xorevia-core --dry-run
cargo publish -p xorevia-core
# … repeat up the list; `cargo publish` refuses if a dependency version is not yet on the registry
```

Two hard lessons baked into the setup: a package without a license file inside it gets rejected by
crates.io (hence the per-crate `LICENSE` copy), and `readme.workspace = true` silently breaks because the
path is resolved relative to *each* crate directory (hence per-crate `readme`).

## 9. CI 建议（矩阵）

| job | 命令 | 为什么单独占一格 |
|-----|------|------------------|
| lint + test | `cargo test --workspace`（Linux + Windows 各一） | 跨平台（`reuseport`/`bind_sockets` 的 `#[cfg(unix)]` 分支只有两边都跑才覆盖得到） |
| all-features | `cargo test --workspace --all-features` | Cargo 会把成员请求的特性**统一**到门面上，这条才是"multipart/circuit-breaker/proxy/access/headers/realip/limit-conn 都在"的真实组合（见 10 §8） |
| kernel（纯内核） | `cargo check -p xorevia --no-default-features --tests` | 曾经的 job 名叫 `minimal`，那个 feature 已删除；裁剪机制始终是 `default-features = false`，job 名别再沿用容易让人以为存在 `--features minimal` |
| feature 矩阵 | 逐条跑 10 §5 的 **57 条** `cargo check` | 每条必须 0 error 0 warning；矩阵里三条 ★（`static-engine` 单开、`static-engine,compress`、`tls` 单开）钉的就是"门面 feature 有没有转发进组件 crate"这类只有展开才暴露的错 |
| 组件包 | `cargo test -p xorevia-h2` / `-p xorevia-h3` / `-p xorevia-proxy` / `-p xorevia-proxy --features tls-upstream` / `-p xorevia-acl` / `-p xorevia-headers` / `-p xorevia-realip` / `-p xorevia-guard --features limit-conn` | `xorevia-h2` 经 `http2`（在 default）、`xorevia-h3` 经 `http3`（默认关）接线；**别拿 `--workspace` 的数字当包内 default**——统一效应会把 `xorevia-proxy` 拉到 153、`xorevia-guard` 拉到 19，真实默认是 145 / 13。包内边界用例仍必须单跑（10 §9.3） |
| app-trimmed | `cargo check -p xorevia-app-atlas --no-default-features --tests` + `cargo check -p xorevia-app-atlas --features multipart --tests` | 业务装配段的 `#[cfg]` 与框架 feature 是两套清单，会各自腐化 |
| bench（可选，允许失败） | `cargo bench -p xorevia --bench http_kernel` | 本机跨轮波动 ±25%，只认同轮对照，不适合当红灯 |
| docs | `cargo doc -p xorevia --no-deps` | 文档链接与 `//!` 完整性 |

---

## 文档站（docs/）的构建与部署

文档站是**独立项目**：Next.js 前端 + `docs/server/` 独立 Cargo 宿主，**没有 Node 服务器**。

```bash
# 前端：静态导出
cd docs
npm install
npm run build                      # → docs/out/（output: "export" + trailingSlash）

# 后端：独立 Cargo 项目（非主工作区 member）
cd server
cargo build --release              # → target/release/xorevia-docs-server.exe（fat LTO）
cargo run --release                # 默认 127.0.0.1:53583
```

单文件部署：把 `xorevia-docs-server.exe` 与 `out/` 拷到目标机，

```bash
xorevia-docs-server.exe --addr 0.0.0.0:53583 --dir ./out
```

部署注意：

- **`trailingSlash: true` 是必须的**：导出后 `/guide/tls` 是 `guide/tls/index.html`，
  静态引擎按目录索引命中；不开则导出成 `guide/tls.html`，深链接 404。
- 宿主用 `SpaMode::NotFound`：多页站未知路径必须 404，不能回壳页。
- 宿主显式 `panel_enabled=false` / `mcp_enabled=false`：面板只有回环闸门、无令牌鉴权，
  绑非回环地址时绝不能开。
- 端口避开 Windows 排除段（`netsh interface ipv4 show excludedportrange protocol=tcp`）；
  落在里面 bind 报 WSAEACCES(10013)。
- 不引网络字体：构建环境访问不到 Google Fonts，字体栈在 `globals.css` 用系统字体。
- 前面挂 nginx/Caddy 时，把 `/` 全量转给宿主即可；它自带 gzip / Range / 缓存校验器。
