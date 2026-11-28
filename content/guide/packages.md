---
title: 统一包管理 CLI
description: 用 xorevia-cli add / update / remove / list 管理语言包、CA、DNS 适配器与 ACME 扩展
section: guide
order: 11
---

# 统一包管理 CLI

所有扩展都视为**包**：语言包、CA 厂商、DNS-01 适配器、ACME 扩展共用同一套命令与元数据格式。CLI 是 `xorevia-cli`（在 `xorevia-core` 工作区构建）。

```bash
cd xorevia-core
cargo run -p xorevia-cli -- catalog           # 可安装的内置包
cargo run -p xorevia-cli -- list              # 当前项目已安装包
cargo run -p xorevia-cli -- add locale-zh     # 安装内置包
cargo run -p xorevia-cli -- add dns-cloudflare --path ./my-cloudflare-adapter
cargo run -p xorevia-cli -- update dns-cloudflare
cargo run -p xorevia-cli -- remove locale-zh
```

## 包是什么

一个包就是一个目录，其中包含 `package.json`：

```json
{
  "name": "dns-cloudflare",
  "version": "1.2.0",
  "kind": "dns",
  "description": "Cloudflare DNS-01 adapter",
  "source": "local"
}
```

`kind` 取 `locale` / `ca` / `dns` / `acme`。`add --path` 会把该目录复制到项目的 `.xorevia/packages/<name>/`，并把元数据记入 `.xorevia/packages.json`；`update` 重新读取本地 `package.json` 并同步版本。

## 内置目录

`catalog` 包含：

- `locale-en` / `locale-zh`：默认英文与中文语言包；
- `ca-*`：Let's Encrypt（含 staging）、ZeroSSL、SSL.com（RSA/ECDSA）、Google Trust、Buypass；
- `dns-*`：80+ 个主流 DNS 厂商的稳定标识。

内置包不需要本地目录即可 `add`；第三方包用 `--path` 提供。

## 与 Cargo feature 的关系

CLI 管理的是**运行时扩展包**（数据/适配器）。框架编译期能力（如 `xorevia-acme` 的 `acme` feature）仍由 Cargo 管理；两者互不冲突：先把 feature 编进来，再用 CLI 选择具体语言/CA/DNS 包。
