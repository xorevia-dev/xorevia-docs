---
title: 客户端 SDK 总览
description: Node/TS、Python、Go、C++ 四个官方 SDK 的共享契约、两种响应信封、错误分类与对真实服务器测试的纪律。
section: sdk
order: 1
---

# 客户端 SDK 总览

`src/clients/` 下有四个官方 SDK：

| 语言 | 目录 | 发布形态 | 传输实现 |
|------|------|----------|----------|
| Node / TypeScript | `src/clients/node/` | npm | 全局 `fetch` + `AbortController` |
| Python | `src/clients/python/` | PyPI | 纯 `urllib.request` |
| Go | `src/clients/go/` | Go module | 标准库 `net/http` |
| C++ | `src/clients/cpp/` | header-only C++17 | 自写 socket |

**四者都不是 cargo member**，各有自己的工具链与测试命令。

---

## 1. 两条硬约束

### 1.1 零运行时依赖

四个 SDK **必须保持零运行时依赖**。Node 用全局 `fetch`（Node ≥ 18），
Python 用 `urllib.request`（3.10+），Go 用标准库，C++ 只用标准库 + socket。

开发依赖可以有（例如 Node 的 `typescript`），但**运行时不行**。

### 1.2 契约单一来源

`src/clients/CONTRACT.md` 是**唯一**的共享契约描述。
服务器契约变化时：**先改 CONTRACT.md，再改四个 SDK**。

不要反过来——先改一个 SDK 再"顺手同步"其它三个，必然漏。

---

## 2. 共享表面

四个 SDK 暴露同一套语义：

| 项 | 说明 |
|----|------|
| `XoreviaClient` | 入口，持有 base URL 与超时 |
| `.system` | 系统探针（health / ready / info / metrics） |
| `.users` | 业务资源示例（list / get / create / update / remove） |
| `raw<T>()` | **不解包**，返回原始响应体 |
| `envelope<T>()` | **解包** `{ok, data}` 信封 |
| `XoreviaError` | **HTTP 层**错误（有状态码与响应体） |
| `XoreviaConnectionError` | **传输/超时**错误（连不上、DNS、TLS、超时） |

`XoreviaError` 与 `XoreviaConnectionError` **刻意分成两个类**：
"服务器返回了 409" 与 "根本没连上服务器" 是不同的处置路径，
合成一个错误类型会迫使调用方去猜。

Python 侧额外有 `users.iter_all()`，自动跟随分页。

---

## 3. 两种响应信封

后端 `/api` 有两种响应形态：

```jsonc
// 信封形式
{ "ok": true, "data": { /* ... */ } }

// 裸形式（探针等）
{ "status": "ok" }
```

- `envelope<T>()` 拆 `{ok, data}`；
- `raw<T>()` 原样返回。

**字段读取默认宽容**：探针 payload 合法地省略计数器
（`ready` 的字段比 `health` 少），所以客户端用 `as_int64_or()` / `as_string_or()` 这类带缺省的读法。
严格的 `as_int64()` 遇到缺失字段会把一个**合法响应**变成客户端错误——
这个 bug 是被真实服务器测试发现的，不是读代码发现的。

---

## 4. 各语言的实现要点

### 4.1 Node / TypeScript

- 基于全局 `fetch`，超时用 `AbortController`；
- 必须**同时**满足 `tsc --strict` 与 Node 的 **strip-only TypeScript loader**；
- 因此子资源用**显式字段赋值**而不是构造器参数属性
  （`constructor(private readonly c: …)` 在 strip-only 模式下被拒绝）。

### 4.2 Python

- 纯 `urllib.request`，无依赖，3.10+；
- 传输加固与 Node 侧**逐条一致**（见 CONTRACT.md）；
- `users.iter_all()` 跟随分页。

### 4.3 Go

- 标准库 `net/http`；
- **测试套件不含任何进程执行代码**（无 `os/exec`）。

### 4.4 C++

- header-only C++17；
- **不链接任何 TLS 后端**：`https://` 必须**响亮地失败**，
  而不是静默降级成明文。这是刻意的安全取舍——一个会悄悄降级的客户端比没有 TLS 更危险；
- **测试套件不含进程执行代码**（无 `system` / `popen`）。

---

## 5. 对真实服务器测试

**四个 SDK 都必须对真实服务器测试**，不是 mock。

| SDK | 谁起服务器 | 端口 |
|-----|-----------|------|
| Node | **自己起**（故意） | 18631 |
| Python | **自己起**（故意） | 18632 |
| Go | **不起**，通过 `XOREVIA_TEST_URL` 接收 | 由调用方给 |
| C++ | **不起**，通过 `XOREVIA_TEST_URL` 接收 | 由调用方给 |

Node 与 Python 会找一个 `target/debug/xorevia[.exe]`（回退 `release`），
配一份一次性 `config.toml` 起进程。可用环境变量覆盖：

| 变量 | 作用 |
|------|------|
| `XOREVIA_TEST_BIN` | 直接指定二进制路径 |
| `XOREVIA_TEST_URL` | 指向一个**已在跑**的服务器（此时不起进程） |

**没有可达服务器时，每个套件都跳过而不是失败**（C++ 只跑离线检查）。

### 5.1 命令

```bash
# Node（需要 Node ≥ 18）
cd src/clients/node
npm install            # 开发依赖：typescript
npm test

# Python（3.10+）
cd src/clients/python
python -m unittest discover -s tests -v

# Go —— 需要已在跑的服务器
XOREVIA_TEST_URL=http://127.0.0.1:8080 go test ./...

# C++ —— 离线检查总是跑；活体检查需要 XOREVIA_TEST_URL
cmake -S clients/cpp -B target/cpp-build -G "Visual Studio 17 2022" -A x64
cmake --build target/cpp-build --config Release
XOREVIA_TEST_URL=http://127.0.0.1:8080 ./target/cpp-build/Release/xorevia_cpp_tests
```

> C++ 那三条命令的工作目录是**工作区根 `src/`**。
> `CMakePresets.json` 的 `binaryDir` 是 `${sourceDir}/../../target/cpp-build`，
> 同样落在 `src/target/cpp-build`。

### 5.2 为什么 Go / C++ 不许起进程

它们的测试套件里**不得出现进程执行代码**。原因：
这两个 SDK 常被嵌进别人的构建流水线，测试不应该有"偷偷起一个服务器"的副作用；
而且嵌入式/交叉编译环境里根本起不了本机进程。
需要活体测试时，由外部提供 `XOREVIA_TEST_URL`。

---

## 6. 二进制路径怎么定位

Node 与 Python 都从**自己的测试目录往上三层**找 `target/`：

```text
src/clients/node/test/     → ../../.. = src/  → src/target/debug/xorevia
src/clients/python/tests/  → parents[3] = src/ → src/target/debug/xorevia
```

因为 **Cargo 工作区根是 `src/`**，构建产物落在 `src/target/`。
Python 侧那个常量叫 `WORKSPACE_ROOT`（不是 `REPO_ROOT`）——它指的是工作区根，不是仓库根。

---

## 7. 改 SDK 的流程

1. **先**更新 `src/clients/CONTRACT.md`；
2. 再改四个 SDK，保持表面与语义一致；
3. 对真实服务器跑四套测试；
4. 同步 `agent/16-客户端SDK.md`（实现卷）与本站页面；
5. 传输加固的任何改动必须**两侧逐条一致**，不能只改一个语言。

---

## 相关页面

- [快速开始](../getting-started/quickstart)
- [安装与构建](../getting-started/installation)
- [贡献指南](../contributing/guide) —— SDK 的红线与测试纪律