---
title: 配置项逐字段详解 · 第 11 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 211
---

# 配置项逐字段详解 · 第 11 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [tls].trusted_certificate

**中文**：类型 `Option<PathBuf>`。`ssl_trusted_certificate`: OCSP 验签的信任锚 PEM 文件（可含链）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
trusted_certificate = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].trusted_certificate` with type `Option<PathBuf>` in the TOML schema. `ssl_trusted_certificate`: OCSP 验签的信任锚 PEM 文件（可含链）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `trusted_certificate = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].reject_handshake

**中文**：类型 `Option<bool>`。`ssl_reject_handshake`: 拒绝所有 TLS 握手（配合 SNI 路由做"黑洞"端点）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
reject_handshake = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].reject_handshake` with type `Option<bool>` in the TOML schema. `ssl_reject_handshake`: 拒绝所有 TLS 握手（配合 SNI routing做"黑洞"端点）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `reject_handshake = true` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].cert_reload_interval

**中文**：类型 `Option<Humantime>`。证书文件轮询重载间隔（本仓便利项, 非 nginx 行为）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
cert_reload_interval = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].cert_reload_interval` with type `Option<Humantime>` in the TOML schema. certificate文件轮询重载间隔（本仓便利项, 非 nginx 行为）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cert_reload_interval = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].sni

**中文**：类型 `Vec<SniEntry>`。SNI 多证书: `[[tls.sni]]` 数组, 每项 `domains` + `cert` + `key` （nginx `server_name` + 证书对）。名字支持一级通配 `*.example.com`。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
sni = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].sni` with type `Vec<SniEntry>` in the TOML schema. SNI 多certificate: `[[tls.sni]]` 数组, 每项 `domains` + `cert` + `key` （nginx `server_name` + certificate对）。名字支持一级通配 `*.example.com`。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `sni = []` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].reject_sni

**中文**：类型 `Vec<String>`。`ssl_reject_handshake` 的按 SNI 版本: 列出的名字握手期直接失败 （精确名或 `*.example.com`）。`reject_handshake = true` 时整监听拒绝, 名单失效。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
reject_sni = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].reject_sni` with type `Vec<String>` in the TOML schema. `ssl_reject_handshake` 的按 SNI 版本: 列出的名字握手期直接失败 （精确名或 `*.example.com`）。`reject_handshake = true` 时整监听拒绝, 名单失效。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `reject_sni = []` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [snientry].domains

**中文**：类型 `Vec<String>`。覆盖的域名（支持一个证书对多个名）。 该字段属于 `snientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[snientry]
domains = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[snientry].domains` with type `Vec<String>` in the TOML schema. 覆盖的domain name（支持一个certificate对多个名）。 It belongs to the `snientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `domains = []` under `[snientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [snientry].cert

**中文**：类型 `PathBuf`。该证书链 PEM。 该字段属于 `snientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[snientry]
cert = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[snientry].cert` with type `PathBuf` in the TOML schema. 该certificate链 PEM。 It belongs to the `snientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cert = "<value>"` under `[snientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [snientry].key

**中文**：类型 `PathBuf`。该私钥 PEM。 该字段属于 `snientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[snientry]
key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[snientry].key` with type `PathBuf` in the TOML schema. 该private key PEM。 It belongs to the `snientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `key = "<value>"` under `[snientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [snientry].listen

**中文**：类型 `Option<String>`。见同名 TOML 字段的源码注释。 该字段属于 `snientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[snientry]
listen = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[snientry].listen` with type `Option<String>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `snientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `listen = "<value>"` under `[snientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [snientry].protocols

**中文**：类型 `Option<Vec<String>>`。见同名 TOML 字段的源码注释。 该字段属于 `snientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[snientry]
protocols = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[snientry].protocols` with type `Option<Vec<String>>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `snientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `protocols = []` under `[snientry]`. Unknown keys are rejected by `deny_unknown_fields`.


