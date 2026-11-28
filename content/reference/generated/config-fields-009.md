---
title: 配置项逐字段详解 · 第 9 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 209
---

# 配置项逐字段详解 · 第 9 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [server].pid

**中文**：类型 `Option<PathBuf>`。见同名 TOML 字段的源码注释。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
pid = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].pid` with type `Option<PathBuf>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `pid = "<value>"` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].worker_processes

**中文**：类型 `Option<usize>`。见同名 TOML 字段的源码注释。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
worker_processes = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].worker_processes` with type `Option<usize>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `worker_processes = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].cert

**中文**：类型 `PathBuf`。证书链 PEM（nginx `ssl_certificate`）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
cert = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].cert` with type `PathBuf` in the TOML schema. certificate链 PEM（nginx `ssl_certificate`）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cert = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].key

**中文**：类型 `PathBuf`。私钥 PEM（nginx `ssl_certificate_key`）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].key` with type `PathBuf` in the TOML schema. private key PEM（nginx `ssl_certificate_key`）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `key = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].listen

**中文**：类型 `Vec<String>`。额外 HTTPS 监听地址；`[tls]` 节必须产出至少一个 HTTPS 端点—— 本列表为空时必须有带 `listen` 的 `[[tls.sni]]`, 否则启动期报错 （没有"复用 server.listen"的隐式回退: 那些地址是明文端点）。 为简化第一版: TLS 端点写在这里, 明文端点写在 `server.listen`。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
listen = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].listen` with type `Vec<String>` in the TOML schema. 额外 HTTPS listen address；`[tls]` 节必须产出至少一个 HTTPS 端点—— 本列表为空时必须有带 `listen` 的 `[[tls.sni]]`, 否则启动期报错 （没有"复用 server.listen"的隐式回退: 那些地址是明文端点）。 为简化第一版: TLS 端点写在这里, 明文端点写在 `server.listen`。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `listen = []` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].allow_tls12

**中文**：类型 `Option<bool>`。允许 TLS 1.2（默认仅 1.3；nginx `ssl_protocols` 的收窄口径）。  与 `protocols` 同时出现时以 `protocols` 为准（后者更完整）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
allow_tls12 = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].allow_tls12` with type `Option<bool>` in the TOML schema. 允许 TLS 1.2（default仅 1.3；nginx `ssl_protocols` 的收窄口径）。  与 `protocols` 同时出现时以 `protocols` 为准（后者更完整）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `allow_tls12 = true` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].client_ca

**中文**：类型 `Option<Vec<PathBuf>>`。mTLS: 客户端 CA 的 PEM 列表（nginx `ssl_client_certificate`）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
client_ca = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].client_ca` with type `Option<Vec<PathBuf>>` in the TOML schema. mTLS: 客户端 CA 的 PEM 列表（nginx `ssl_client_certificate`）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `client_ca = []` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].protocols

**中文**：类型 `Option<Vec<String>>`。`ssl_protocols`: `["TLSv1.2", "TLSv1.3"]`（大小写不敏感；TLS1.0/1.1 报错）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
protocols = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].protocols` with type `Option<Vec<String>>` in the TOML schema. `ssl_protocols`: `["TLSv1.2", "TLSv1.3"]`（大小写不敏感；TLS1.0/1.1 报错）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `protocols = []` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].ciphers

**中文**：类型 `Option<String>`。`ssl_ciphers`: TLS1.2 套件的 OpenSSL cipher string（`HIGH:!aNULL:!MD5`）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
ciphers = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].ciphers` with type `Option<String>` in the TOML schema. `ssl_ciphers`: TLS1.2 套件的 OpenSSL cipher string（`HIGH:!aNULL:!MD5`）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `ciphers = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].tls13_ciphersuites

**中文**：类型 `Option<String>`。`ssl_conf_command Ciphersuites ...`: TLS1.3 套件列表。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
tls13_ciphersuites = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].tls13_ciphersuites` with type `Option<String>` in the TOML schema. `ssl_conf_command Ciphersuites ...`: TLS1.3 套件列表。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `tls13_ciphersuites = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


