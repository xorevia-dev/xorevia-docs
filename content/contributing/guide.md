---
title: 贡献指南
description: 从环境准备到提交检查单——参与 Xorevia 开发需要知道的全部约定、红线与验证流程。
section: contributing
order: 1
---

# 贡献指南

Xorevia 是一个**手写 HTTP/1.1 内核**的 Rust Web 框架，外加一套可直接开发的业务骨架、
前端静态产物落位目录，以及四语言客户端 SDK。它按 nginx 的模块分层对齐能力，
但对"做不到"的事一律**登记缺口而不是假装支持**。

这份指南面向准备改这个仓库的人（含 AI 代理）。它不是理想规范，而是仓库里**实际在用**的做法。

> 更细的实现指南在仓库的 `agent/` 目录（17 卷，本地文档）。本文是它的入口与摘要；
> 遇到具体改动，先查 `agent/README.md` §2 的任务路由表，命中后**只读那一节**。

---

## 1. 开发环境

| 依赖 | 版本 / 说明 |
|------|-------------|
| Rust | `rust-version = 1.97`，`edition = 2024`（根清单 `[workspace.package]`） |
| tokio | 多线程运行时；`panic = "unwind"` **不可改**（见 §4 红线 4） |
| Node.js | ≥ 18（前端 Next.js 16 静态导出、文档站、Node SDK 用全局 `fetch`） |
| Python | ≥ 3.10（Python SDK 与互操作夹具） |
| Go / CMake | Go SDK 与 C++ SDK（header-only C++17）各自的工具链 |
| openssl | 仅 TLS 端到端测试现签证书用；**没有它时测试干净跳过而不是失败** |

仓库根**不是** Cargo 工作区根：

```text
xorevia/
├── README.md  LICENSE  VERSION      # 面向人的文档
├── AGENTS.md  HANDOVER.md           # AI 协作文档（本地，不入库）
├── agent/                           # 17 卷实现指南（本地，不入库）
├── docs/                            # 使用文档 + 本文档站
├── logs/                            # 验证日志（本地）
└── src/                             # ★ Cargo 工作区根
    ├── Cargo.toml  Cargo.lock
    ├── crates/                      # 59 个组件/能力 crate
    ├── apps/                        # app-shared / app-atlas / app-lyra
    ├── clients/                     # node / python / go / cpp（不是 cargo member）
    ├── frontend/                    # web-src（源码）+ web（产物落位）
    ├── test/                        # interop / interop-h3（独立工作区）
    └── target/                      # 构建缓存
```

**所有 cargo 命令都在 `src/` 下执行。** 在仓库根则加 `--manifest-path src/Cargo.toml`。

---

## 2. 第一次跑起来

```bash
cd src

cargo run                        # 默认发行版 xorevia：纯 API，127.0.0.1:8080
curl http://127.0.0.1:8080/api/health
curl http://127.0.0.1:8080/api/info
```

`default-members = ["apps/app-atlas"]`，所以裸跑 `cargo run` / `cargo build` / `cargo test`
**只作用于独立版**。全工作区验证必须显式加 `--workspace`。

想让同一个二进制托管前端与运维面板，写一份 `config.toml`：

```toml
[static]
enabled = true          # 挂 src/frontend/web/ 到 /

[panel]
enabled = true          # 挂 /api/panel/**（仅回环可达）
```

`config.example.toml` 在 `src/apps/app-atlas/`，逐键都有注释。
独立版也可以直接读 `nginx.conf`（见[迁移指南](../migration/nginx-to-xorevia)）。

---

## 3. 依赖方向：一条不能违反的单向边

```text
xorevia（门面）
  → xorevia-lite / xorevia-standard / xorevia-full（预设包）
    → 组件 crate（xorevia-rt / xorevia-static / xorevia-proxy / …）
      → xorevia-core（报文内核 + 跨层共享类型）
```

- **组件 crate 之间不成环。** 两个平级 crate 都需要的类型一律下沉到 `xorevia-core::context`
  （现有的 `BoxFuture` / `PeerInfo` / `TlsEstablished` / `RequestIdValue` 就是这么来的）。
- 业务代码只写 `use xorevia::prelude::*`。两个发行版通过 `xorevia-app-shared` 依赖 `xorevia-lite`，
  但依赖键仍改名成 `xorevia`，所以业务侧路径不变。
- `pub(crate)` 不能跨 crate。拆包时被迫提升可见性的项要标 `#[doc(hidden)]`
  并写明"给门面的框架内部 API"（例：`Router::dispatch`、`HeaderMap::push_parsed`）。
- 单测随实现留在各自 crate；**端到端与基准留在门面 `xorevia`**。
  测试允许 `[dev-dependencies]` 反向依赖（Cargo 允许 dev 环），
  但**不要为了让测试编译而把可选能力变成必需依赖**。

---

## 4. 九条红线（违反任何一条都是 bug）

1. **禁止 `unsafe`。** 根清单 `[workspace.lints.rust] unsafe_code = "forbid"`，
   每个 crate 用 `[lints] workspace = true` 继承。不要为了讨好借用检查器加 `unsafe`——重新设计。
2. **协议层零第三方 HTTP 依赖。** 永远不引入 `hyper` / `axum` / `http` / `httparse` / `tower`。
   非可选依赖只有 `tokio` `bytes` `memchr` `serde` `serde_json`，加上 `xorevia-rt` 的 `socket2`
   （`backlog` 必须在**每条**绑定路径上真实生效，std 做不到）。依赖**按 crate 声明**，不堆在门面。
3. **库代码不读配置文件。** 框架与 `app-shared` 不得读 `.toml`/`.json`/`.env`，不得用 `std::env::var`。
   每个开关都是 `ServerConfig` 字段或 Builder 方法。
   **唯一例外**：`app-atlas` 这个"进程形态"发行版读一份可选 TOML
   （`config.toml` 或 `--config <path>`），因为"像 nginx 一样起进程"的二进制不能要求运维重新编译。
   该读取器把每个键映射到既有真实旋钮、拒绝未知键、拒绝解析不了的时长，
   并且**某节需要的 feature 没编进来时在启动期报错**——静默忽略会重新造出假开关。
4. **`panic = "unwind"` 不可改。** `CatchPanic` 依赖它做每请求隔离；换成 `abort` 会挂 7 个测试。
5. **新增依赖先问能不能自研。** 必须加则：放进**拥有它的组件 crate**（不是门面）、
   `optional = true` + 专属 feature + `default-features = false`，版本用 `cargo add` 取
   （**绝不凭记忆写版本号或 API**），并登记在根 `[workspace.dependencies]`，crate 里写 `workspace = true`。
6. **零警告标准。** `cargo test` / `cargo check` 在默认与裁剪 feature 下都必须无警告。
7. **未经明确要求不提交。** 不要擅自 `git commit` / `git push`。
8. **不留临时产物。** 验证脚本、抓包、日志一律落 `target/`（已 gitignore），收尾前删掉。
9. **禁止空壳开关。** 每个 feature / Builder 方法 / 公开声明都必须绑定真实宿主实现。
   做不到就**删掉这个控制并把缺口登记**在 `agent/14`（nginx 对齐）与 `agent/13`（已知边界）；
   未实现的路径必须**返回错误而不是成功**。
   据此已删除六个假开关：`hot-reload`、`tls-reload`、`precompress`、`gzip`、`brotli-algo`、`minimal`
   （其中 `gzip` / `brotli-algo` 后来**做实后重新引入**，现在真正转发进
   `xorevia-compress` / `xorevia-static` / `xorevia-gunzip` 并裁剪编译进来的编解码器集合）。

### 4.1 两条用血换来的 feature 铁律

**门面 feature 必须把能力显式转发进组件 crate。**

```toml
# ✅ 正确：? 让"组件没被依赖时"也不会报错
compress      = ["dep:xorevia-compress", "xorevia-static?/compress"]
cache-control = ["static-engine", "xorevia-static/cache-control"]
range         = ["static-engine", "xorevia-static/range"]

# ❌ 错误：只点亮门面自己的依赖，组件里的 #[cfg] 分支仍然编译不进来
compress = ["dep:xorevia-compress"]
```

真实事故：门面 `compress` 从未转发 `xorevia-static/compress`，于是静态引擎的动态压缩分支
（`negotiate_dynamic` / `dynamic_compress`）**半年没被编译进去**，
对外表现为"开了压缩、静态资源却永远不压"，而且**全部测试是绿的**——
因为没有任何用例断言"开了 compress 的静态资源应该被压缩"。Cargo 不认为这是错。

**同一纪律适用于发行版**：`app-atlas` / `app-lyra` 的 feature 必须转发
`xorevia-app-shared/<同名>`；直接写 `xorevia/xxx` 会造出"这里开了、共享层没开"的假开关。
三个 Cargo.toml（app-shared + 两个发行版）的 `[features]` 表必须**逐字一致**。

**纯运行时开关不要配编译期 feature。** `ServeDir::precompressed` 是运行时能力，
给它编一个 `precompress` 反而造出"编译期能裁、实际无关"的假维度。

---

## 5. 代码约定

### 5.1 文件与命名

| 类别 | 风格 | 例子 |
|------|------|------|
| 文件 | 一个能力一个文件，文件头必须有 `//!` 模块说明 | `xorevia-static/range.rs` |
| 类型 | 大驼峰 | `ServeDir`、`ParserLimits`、`Fingerprint` |
| 函数 | 蛇形动宾 | `scan_head`、`should_return_304` |
| 判定 | `is_*` / `has_*` | `is_draining()`、`body_must_be_empty()` |
| 钩子 | `note_*` / `on_*` | `note_rate_limited()` |
| 构造 | `new` / `with_*` / 语义名 | `RateLimit::per_ip`、`Cors::permissive` |
| builder | 同名方法返回 Self，终点 `into_layer::<S>()` / `build()` | `Compression::builder().min_size(1024).into_layer()` |
| feature | 全小写-连字符，**语义而非实现** | `static-engine`（不是 `rustls`） |
| 私有性 | 内部符号一律 `pub(crate)`，只有 `lib.rs` 出口是 `pub` | — |

文件内顺序：模块头注释 → `use` → 常量 → 类型 → `impl` → 自由函数 → `#[cfg(test)] mod tests`。
大文件用 `// ---- 小节名 ----` 分区。

### 5.2 注释

- **注释一律中文**，术语（`Content-Length`、`keep-alive`、`chunked`）保留英文原词。
- **写"为什么"而不是"做了什么"**：

  ```rust
  // 未发送 Accept-Encoding：按 identity 处理。
  // RFC 9110 §12.5.3 允许服务端假定客户端接受任意编码，但实践中
  // 不带该头的多为 curl / 脚本 / 健康探针，它们不会解压，拿到压缩字节只会读到乱码。
  ```

- 引用规范写 `RFC 9112 §6.3`、`RFC 6455 §5.2`。
- 决策性注释要注明代价/取舍。
- 能编译的文档示例用 ` ```no_run `，伪代码用 ` ```ignore `。

> ⚠️ **编码红线**：源码是 **UTF-8 无 BOM**。Windows PowerShell 下**绝不**用
> `Get-Content | Set-Content`、`rg | Out-File` 改写源文件——PS 5.1 按 GBK 解码 UTF-8，
> 写回后中文注释变成不可逆乱码。必须脚本化时用
> `[IO.File]::ReadAllText/WriteAllText(path, (New-Object Text.UTF8Encoding($false)))`。

### 5.3 错误处理

| 场景 | 做法 |
|------|------|
| 业务失败 | 返回 `Result<T>`（= `Result<T, AppError>`），`?` 冒泡；选最贴切的变体（`Conflict` 而非 `BadRequest`） |
| 外部输入 | **禁止** `unwrap()`/`expect()` 直接作用于不可信输入 |
| 允许 unwrap | 测试断言、不可能失败的 `static` 初始化解析、`Mutex` 中毒后 `into_inner()` |
| 锁中毒 | `lock().unwrap_or_else(\|e\| e.into_inner())`——不让一次 panic 永久废掉指标/缓存 |
| match 穷尽 | 状态码/错误映射**不要**加 `_ =>` 兜底，让编译器在新增变体时提醒 |

新增 `AppError` 变体必须**同时**更新 `status()` / `code()` / `message()`。

### 5.4 异步与并发

- Handler 用 `async fn`，**不要** `#[async_trait]`；trait 里用 AFIT（`-> impl Future + Send`）。
- 闭包做处理器必须 `move || async move { ... }`（Future 需 `'static`）。
- 不阻塞 worker：CPU 密集用 `spawn_blocking`，文件 IO 用 `tokio::fs`，大文件写出分段 64 KiB。
- 共享状态一律 `Arc`；高频写用原子或 `ShardedMap` 分片，不用全局 `Mutex`。
- 每个可能悬挂的 IO 都用 `tokio::time::timeout` 包住。
- `select!` 分支里的 `recv()` 若可能丢消息，要么 `biased;` 明确优先级，要么接受重复。

### 5.5 中间件与处理器

- `Middleware::handle(&self, req, next)`；builder 以 `into_layer::<S>()` 收尾。
- **先注册者在外层。** `CatchPanic` 必须在最外层；`AdminGuard` 必须在治理中间件之后、`mount` 之前。
- 处理器直接注册 `async fn`；`RawRequest` 放参数表最后。

---

## 6. 测试与验证

### 6.1 命令

```bash
cd src

cargo check --workspace                                   # 最快反馈
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo test --workspace                                    # 必须全绿零警告
cargo test --workspace --all-features                     # 同上，编入全部可选能力
cargo bench -p xorevia --bench http_kernel                   # 内核基准
```

精确通过数**随 feature 集合变化，从运行结果里读，不要写死在文档里**。

### 6.2 端到端测试的铁律

- **一律自写裸 `TcpStream` 客户端**，绝不用框架自己的解析器，绝不引第三方 HTTP 客户端库。
  用被测代码验证被测代码等于没验。
- `#[tokio::test(flavor = "multi_thread", worker_threads = 4)]`。
- `set_level(Level::Error)` 静音。
- 夹具在 `Drop` 里调 `shutdown.trigger()`。
- **端口必须由内核分配**：监听 `:0` + `App::bound_addresses()` 回读。
  不要"占一个端口再放掉"——那是竞态。
- 每个修复必须附**能复现原缺陷**的测试：先看它红，再看它绿。
- 每个客户端可观察的差异都要有 e2e 用例。

### 6.3 全局态必须串行

动 `telemetry::metrics` 的测试必须持 `test_guard()` 并做增量断言（进程级全局态）。
**锁必须覆盖每一个用例**：只要有一个跑链条的用例漏了锁，
"计数没有增加"这类**否定断言**就会随机翻红（`--all-features` 与工作区统一后必现）。

### 6.4 feature 矩阵

涉及 `cfg` 的改动必须跑矩阵（全表 57 组合：门面 50 + 业务层 7，见 `agent/10` §5），
每条 0 error 0 warning。三条最关键的★组合：

```bash
cargo check -p xorevia --no-default-features --features static-engine --tests   # 无 compress，必须独立通过
cargo check -p xorevia --no-default-features --features static-engine,compress --tests
cargo check -p xorevia --no-default-features --features tls --tests
```

### 6.5 基准只认同轮对照

本机跨轮波动可达 **±25%**（Windows 频率调度 + 后台活动）。
"优化有没有效"必须由**同一次运行里两条用例之比**说话——加优化就顺手加一条对照用例。

压测用仓库自带工具（裸 socket，不需要 oha/wrk）：

```bash
cargo build --release -p xorevia-app-atlas --examples
./target/release/examples/bench_server.exe --addr 127.0.0.1:8081   # 不带限流的上限
./target/release/examples/loadgen.exe --url http://127.0.0.1:8081/json -c 64 -d 10 --warmup 2
```

**测上限要用不带限流的装配**：全栈 demo 的 `RateLimit::per_ip(120, 40)`
会让压测结果变成"限流阈值"。要看治理链代价就加 `--governed` 跑同参数对照。

### 6.6 客户端 SDK

`src/clients/` 下的 node / python / go / cpp **不是 cargo member**，各有自己的工具链与测试命令。
四者都必须保持**零运行时依赖**，并且必须对**真实服务器**测试。

- **Go 与 C++ 的测试套件不得含进程执行代码**（无 `os/exec`、无 `system`/`popen`）：
  它们通过 `XOREVIA_TEST_URL` 接收一个已在跑的服务器。Node 与 Python 故意自己起进程。
- **C++ 客户端不链接任何 TLS 后端**——`https://` 必须**响亮地失败**，而不是静默降级成明文。
- 服务器契约变化时，**先**更新 `src/clients/CONTRACT.md`，**再**改四个 SDK。

---

## 7. 改动流程（按顺序）

1. 读 `agent/README.md` §2 路由表命中的那一节；确认能力是"还没有"还是"故意不做"。
2. 定位改动：**按符号名搜索，不要按行号**（文档里的锚点是搜索关键词，行号会漂）。
3. 写实现 + 单测；影响外部行为就加 e2e。
4. 验证：`cargo test --workspace` →（涉及 cfg）feature 矩阵 →（性能敏感）对基线跑 `cargo bench`。
5. **文档同步义务**：
   | 改了什么 | 同步哪里 |
   |----------|----------|
   | 客户端可见行为 | `agent/05`（HTTP 语义契约） |
   | 配置项 / feature | `docs/08-配置项参考` |
   | 缺陷修复 | `agent/13` 故障表加一行 |
   | 新约定 | `agent/12` |
   | 面板 / 发行版 / 前端 | `agent/15` |
   | nginx 对齐 / feature 增删 | `agent/14` |
   | 新增业务端点 | `agent/06` §10 的 `endpoints[]` **两处都要改** |
6. 清理临时文件，确认工作树只有预期改动。
7. 汇报"改了什么 / 怎么验证 / 什么没做"。

---

## 8. 新增一个组件 crate

完整骨架见 `agent/11` Recipe 16。要点：

1. 目录 `src/crates/xorevia-<组件>/`，lib 名 = 包名下划线化（`xorevia_<组件>`）。
2. `Cargo.toml`：`version.workspace = true` 等继承项、`readme = "../../../README.md"`、
   `[lints] workspace = true`；第三方件 `optional = true` + 专属 feature。
3. 根清单 `[workspace.dependencies]` 登记 `path = "crates/xorevia-<组件>"`；
   `members = ["crates/*", …]` 的通配会自动收编，不需要逐个登记。
4. 门面 `xorevia` 加同名 feature 并**显式转发**（§4.1）；三个预设包按需转发。
5. 跨层类型下沉 `xorevia-core::context`，不要与平级 crate 互相 `use`。
6. 单测留在本 crate；e2e 放门面 `xorevia/tests/`。
7. 在 `agent/14` 登记它对齐了 nginx 的哪个模块、属于哪一档（等价 / 部分 / 缺失）。

---

## 9. 提交前检查单（Definition of Done）

- [ ] `cargo test --workspace` 全绿且**零警告**；`--all-features` 同样全绿
- [ ] 涉及 cfg：feature 矩阵全绿
- [ ] 新增/变更的对外行为有 e2e 断言
- [ ] 相关文档已同步（§7 第 5 步）
- [ ] 无 `unsafe`、无新第三方 HTTP 依赖、无库代码读配置文件
- [ ] 中文注释未被 PowerShell 管道破坏
- [ ] 临时脚本/输出已删除，工作树干净
- [ ] 未擅自 commit / push

---

## 10. 高频坑（节选，完整 16 条见 `AGENTS.md` §8）

1. `ServeDir::dir(url_prefix, path)` —— **前缀在前**。写反的表现是"静态全 404"。
2. `web_dir()` 基于 `CARGO_MANIFEST_DIR/../../frontend/web`
   （base 是 `src/apps/app-shared/`，`../../` 落在工作区根 `src/`）。少写一层会静默指向错误目录。
3. 测试里 `curl -X HEAD` 会挂 30 秒（curl 等报体）→ 用 `curl -I` 或裸 socket。
4. `HttpClient`/浏览器会预归一化 `../` → 路径穿越测试必须用裸 socket 发原始字节。
5. 手搓 WS 帧：text `0x1`、binary `0x2`、continuation `0x0`。搞混会误判"分片重组失败"。
6. Windows 上跑着的 `xorevia.exe` 会锁住产物 → 构建前先停进程。
7. **同名模块 ≠ 同名测试目标**：`static_e2e` 既指 `tests/server_e2e.rs` 里的 `mod static_e2e`，
   也指独立文件 `tests/static_e2e.rs`。说清楚你指哪个。
8. **IPv6 全是冒号**：任何对 `host:port` 用 `split(':')` / `rsplit_once(':')` 都是错的。
   一律走 `xorevia_core::util::addr::split_authority`；`::ffff:a.b.c.d` 与 `a.b.c.d` 必须算同一个源。
9. 给带专属头的错误响应（如 429 的 `Retry-After`）追加头时，
   要"先生成响应再 `headers_mut().insert`"，**不要** `with_header`（它会升级成 `Custom` 并丢掉那个头）。
10. **面板是回环限定，不是令牌保护**：`PanelGuard` 只看**直连 socket 对端**是否回环，
    故意忽略 `X-Forwarded-For`，并在**解码后**的路径上判前缀。
    同机反代看起来仍是回环，所以**绝不要把面板代理到公网**。

---

## 11. 怎么提改动

- 一个改动一个语义提交；提交信息说清**为什么**，不只是改了什么。
- 修复必须附能复现原缺陷的测试。
- 不确定"这是 bug 还是设计"时，先查 `agent/13`（已知缺陷与边界）——
  很多看起来像缺陷的行为是**点名登记的取舍**，例如 `limit_conn` 数的是在途请求而非 TCP 连接、
  限流 zone 不跨进程共享。
  **但文档也会过期**：`agent/13` 里"`limit_req` 只有令牌桶、没有 `nodelay`"的说法已经陈旧，
  源码里 `RateLimit` 现在两种算法都有（`leaky_bucket()` / `nodelay()` / `delay_requests()` / `with_status()`）。
  下结论前以源码为准。
- 想加一个 nginx 有而 Xorevia 没有的能力：先查 `agent/14` 的三档矩阵
  （等价 / 部分 / 缺失），确认它不是**故意不做**的
  （nginx Plus / 重 C 绑定模块与依赖红线直接冲突，不是遗漏）。