---
title: 配置项逐字段详解 · 第 29 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 229
---

# 配置项逐字段详解 · 第 29 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [streamtls].alpn

**中文**：类型 `Vec<String>`。`ssl_alpn` 宣告列表（如 `["h2"]`）。 该字段属于 `streamtls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamtls]
alpn = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamtls].alpn` with type `Vec<String>` in the TOML schema. `ssl_alpn` 宣告列表（如 `["h2"]`）。 It belongs to the `streamtls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `alpn = []` under `[streamtls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamtls].sni

**中文**：类型 `Vec<StreamTlsSniEntry>`。按 SNI 的多证书（`server_name` + 证书对）。 该字段属于 `streamtls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamtls]
sni = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamtls].sni` with type `Vec<StreamTlsSniEntry>` in the TOML schema. 按 SNI 的多certificate（`server_name` + certificate对）。 It belongs to the `streamtls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `sni = []` under `[streamtls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamtlssnientry].domains

**中文**：类型 `Vec<String>`。覆盖的域名（支持一级通配）。 该字段属于 `streamtlssnientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamtlssnientry]
domains = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamtlssnientry].domains` with type `Vec<String>` in the TOML schema. 覆盖的domain name（支持一级通配）。 It belongs to the `streamtlssnientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `domains = []` under `[streamtlssnientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamtlssnientry].cert

**中文**：类型 `PathBuf`。见同名 TOML 字段的源码注释。 该字段属于 `streamtlssnientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamtlssnientry]
cert = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamtlssnientry].cert` with type `PathBuf` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `streamtlssnientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cert = "<value>"` under `[streamtlssnientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamtlssnientry].key

**中文**：类型 `PathBuf`。见同名 TOML 字段的源码注释。 该字段属于 `streamtlssnientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamtlssnientry]
key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamtlssnientry].key` with type `PathBuf` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `streamtlssnientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `key = "<value>"` under `[streamtlssnientry]`. Unknown keys are rejected by `deny_unknown_fields`.


