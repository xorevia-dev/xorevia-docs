---
title: 安装与构建
description: 工具链要求、从源码构建、release 与 feature 裁剪、预设包选择，以及 Windows 上的构建陷阱。
section: getting-started
order: 2
---

# 安装与构建

Xorevia 目前**从源码构建**（仓库尚无远端，`repository` 字段留空）。
没有发布到 crates.io 的包，所以 `cargo add xorevia` 还不可用。

---

## 1. 工具链

| 依赖 | 版本 | 用途 |
|------|------|------|
| Rust | `rust-version = 1.97`，`edition = 2024` | 框架与两个发行版 |
| Node.js | ≥ 18 | 前端 Next.js 静态导出、文档站、Node SDK（全局 `fetch`） |
| Python | ≥ 3.10 | Python SDK 与互操作夹具 |
| Go | 任意近期版本 | Go SDK |
| CMake + MSVC | C++17 | C++ SDK（header-only） |
| openssl | 可选 | **仅** TLS 端到端测试现签证书；没有它时测试**干净跳过而不是失败** |

非可选的第三方依赖只有 `tokio` `bytes` `memchr` `serde` `serde_json`，
加上 `xorevia-rt` 的 `socket2`。协议层**零第三方 HTTP 依赖**。

---

## 2. 工作区根在 `src/`

```text
xorevia/
├── README.md  LICENSE  VERSION
├── agent/          实现指南（本地）
├── docs/           使用文档 + 本文档站
├── logs/           验证日志（本地）
└── src/            ★ Cargo 工作区根
    ├── Cargo.toml  Cargo.lock
    ├── crates/     59 个组件 crate
    ├── apps/       app-shared / app-atlas / app-lyra
    ├── clients/    node / python / go / cpp（不是 cargo member）
    ├── frontend/   web-src（源码）+ web（产物）
    ├── test/       interop / interop-h3（独立工作区）
    └── target/     构建缓存
```

**所有 cargo 命令在 `src/` 下执行**；在仓库根则加 `--manifest-path src/Cargo.toml`。

```bash
cd src
cargo check --workspace        # 最快反馈
```

---

## 3. 构建

### 3.1 默认发行版

```bash
cd src
cargo build                    # 只构建 xorevia-app-atlas（default-members）
cargo build --release          # fat LTO，约 1.5–4 分钟
cargo build --workspace        # 全部 62 个 member
```

`default-members = ["apps/app-atlas"]`，所以裸跑 `cargo build` / `cargo run` / `cargo test`
**只作用于独立版**。全工作区操作必须显式加 `--workspace`。

产物：

| 发行版 | 产物 |
|--------|------|
| `app-atlas` | `target/release/xorevia[.exe]` |
| `app-lyra` | 库，**无二进制**（宿主自己写 `main`） |

### 3.2 release profile

根清单里 `[profile.release]` 开了 fat LTO。
**`panic = "unwind"` 不可改**：`CatchPanic` 依赖它做每请求隔离，换成 `abort` 会挂 7 个测试。

### 3.3 feature 裁剪

```bash
# 最小内核：只留协议 + 运行时 + 路由 + 处理器 + 中间件链
cargo build -p xorevia --no-default-features

# 只加静态引擎（不含压缩）——这条必须能独立通过编译
cargo check -p xorevia --no-default-features --features static-engine --tests

# 静态 + 压缩
cargo check -p xorevia --no-default-features --features static-engine,compress --tests

# 全开
cargo build -p xorevia --features full
```

`default` 含 13 项：`static-engine` `cache-control` `range` `compress` `cors` `trace`
`rate-limit` `metrics` `reuseport` `ws` `sse` `tls` `http2`。

**`http3` 不在 `default` 也不在 `full` 里**——同 nginx 的 `--with-http_v3_module`，要显式开。
编入后运行时还需 `ServerConfig::with_http3` + 一个 TLS 端点。

完整表见 [feature 参考](../reference/features)。

### 3.4 预设包

| 包 | 定位 |
|----|------|
| `xorevia-lite` | 最小内核，其余按需 opt-in |
| `xorevia-standard` | 常用能力集合 |
| `xorevia-full` | 一键全开 |

三者都 `pub use xorevia::*`，业务代码路径不变。业务侧依赖键改名成 `xorevia`：

```toml
xorevia = { package = "xorevia-lite", path = "../../crates/xorevia-lite", default-features = false }
```

---

## 4. 前端与文档站

### 4.1 面板前端

```bash
cd src/frontend/web-src/xorevia-web
npm install
npm run build                       # Next.js 静态导出到 out/
node ../../sync-web.mjs             # 同步到 src/frontend/web/
```

`sync-web.mjs` 零第三方依赖（Node 18+），**先删旧产物再复制**。
为什么必须先删：Next.js 每次 build 都换 buildId 与 chunk 哈希，覆盖式复制会把上一轮的
`_next/static/<oldBuildId>/` 全留在原地——静态引擎照样服务它们，前端却再也不会引用。

### 4.2 本文档站

```bash
cd docs
npm install
npm run build                       # 静态导出到 docs/out/

cd server                           # 独立 Rust Cargo 项目（非主工作区 member）
cargo run --release
# → http://127.0.0.1:8099
```

文档站**没有 Node 服务器**：Next.js 静态导出，由 `docs/server/` 这个独立 Cargo 项目
以 path 依赖引用 Xorevia 内嵌包来托管。宿主自己持有 `main`、runtime 与信号处理，
并显式关掉面板与 MCP。

自定义地址与产物目录：

```bash
cargo run --release -- --addr 0.0.0.0:8099 --dir ../out
```

编译产物 `docs/server/target/release/xorevia-docs-server.exe` 可单文件部署。

---

## 5. 客户端 SDK

`src/clients/` 下的四个 SDK **不是 cargo member**，各有自己的工具链：

```bash
cd src/clients/node    && npm install && npm test
cd src/clients/python  && python -m unittest discover -s tests -v
cd src/clients/go      && XOREVIA_TEST_URL=http://127.0.0.1:8080 go test ./...
cd src/clients/cpp     && cmake -S . -B ../../target/cpp-build && cmake --build ../../target/cpp-build --config Release
```

四者都必须保持**零运行时依赖**，并对**真实服务器**测试。
Go 与 C++ 的测试套件**不得含进程执行代码**（无 `os/exec`、无 `system`/`popen`），
它们通过 `XOREVIA_TEST_URL` 接收一个已在跑的服务器；Node 与 Python 故意自己起进程。

详见 [SDK 总览](../sdk/overview)。

---

## 6. Windows 上的构建陷阱

### 6.1 运行中的二进制会锁住产物

`xorevia.exe` / `docs_server.exe` 在跑时，`cargo build` 会因文件被占用而失败。
**先停进程再构建**。

### 6.2 PowerShell 管道会破坏 UTF-8 中文注释

源码是 **UTF-8 无 BOM**，注释一律中文。PS 5.1 按 GBK 解码 UTF-8 字节，
`Get-Content | Set-Content`、`rg | Out-File` 写回后中文注释变成**不可逆乱码**。

必须脚本化时用：

```powershell
[System.IO.File]::ReadAllText($path, (New-Object System.Text.UTF8Encoding($false)))
[System.IO.File]::WriteAllText($path, $text, (New-Object System.Text.UTF8Encoding($false)))
```

且 `.ps1` 脚本自身只写 ASCII，中文数据放独立 UTF-8 文件读取。

### 6.3 端口排除段导致 bind 失败

Windows 的 Hyper-V / WinNAT 会保留大段动态端口。落在排除段里 bind 会报
**WSAEACCES(10013)**（"以一种访问权限不允许的方式做了一个访问套接字的尝试"），
而不是常见的"端口占用"。查排除段：

```powershell
netsh interface ipv4 show excludedportrange protocol=tcp
```

文档站默认用 **8099** 就是为了避开常见的排除段。独立版默认 8080 在某些机器上同样会撞上，
用 `--addr` 或 `config.toml` 换一个即可。

### 6.4 移动 `target/` 会留下旧绝对路径

incremental 会话目录与 `.fingerprint` 里记录的是**绝对路径**。
移动 `target/` 之后 rustc 会尝试清理旧路径并报
`error deleting lock file for incremental compilation session directory ...`。
这不是代码缺陷，但会破坏零警告标准——清掉 `.fingerprint` 与 `incremental` 重建即可。

### 6.5 删除大型构建目录很慢

Git Bash 的 `rm -rf` 在 Windows 上逐文件走 POSIX 模拟，删 Rust 的 `incremental/`
（几十万个小文件）可能要几十分钟。用原生 `rmdir /s /q` 快得多；
若仍有空目录壳残留，补第二遍即可。

---

## 7. 验证

```bash
cd src
cargo test --workspace                    # 必须全绿且零警告
cargo test --workspace --all-features     # 同上，编入全部可选能力
cargo clippy --workspace --all-targets --all-features -- -D warnings
```

精确通过数**随 feature 集合变化，从运行结果里读**，不要写死。

涉及 `cfg` 的改动必须跑 feature 矩阵（57 组合），详见[贡献指南](../contributing/guide)。

---

## 相关页面

- [快速开始](quickstart)
- [构建与部署](../reference/build-deploy) —— 部署、systemd、Docker、反代
- [feature 参考](../reference/features)
- [贡献指南](../contributing/guide)