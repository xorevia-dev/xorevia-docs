---
title: 配置项逐字段详解 · 第 10 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 210
---

# 配置项逐字段详解 · 第 10 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [tls].ecdh_curves

**中文**：类型 `Option<String>`。`ssl_ecdh_curve` / `ssl_conf_command Groups ...`: `X25519:P-256:P-384`。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
ecdh_curves = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].ecdh_curves` with type `Option<String>` in the TOML schema. `ssl_ecdh_curve` / `ssl_conf_command Groups ...`: `X25519:P-256:P-384`。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `ecdh_curves = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].conf_commands

**中文**：类型 `Vec<String>`。`ssl_conf_command` 原生写法: 每项 `"<Name> <Value>"`（只支持 `Ciphersuites` / `Groups`）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
conf_commands = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].conf_commands` with type `Vec<String>` in the TOML schema. `ssl_conf_command` 原生写法: 每项 `"<Name> <Value>"`（只支持 `Ciphersuites` / `Groups`）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `conf_commands = []` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].verify_client

**中文**：类型 `Option<String>`。`ssl_verify_client`: `off` / `on` / `optional` / `optional_no_ca`。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
verify_client = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].verify_client` with type `Option<String>` in the TOML schema. `ssl_verify_client`: `off` / `on` / `optional` / `optional_no_ca`。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `verify_client = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].verify_depth

**中文**：类型 `Option<usize>`。`ssl_verify_depth`: `0` = 不限；缺省不限（nginx 默认 1, 见 agent/14 §6.13）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
verify_depth = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].verify_depth` with type `Option<usize>` in the TOML schema. `ssl_verify_depth`: `0` = 不限；缺省不限（nginx default 1, 见 agent/14 §6.13）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `verify_depth = 1` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].session_cache

**中文**：类型 `Option<String>`。`ssl_session_cache`: `off` / `none` / `builtin[:n]` / `shared:name:size`。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
session_cache = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].session_cache` with type `Option<String>` in the TOML schema. `ssl_session_cache`: `off` / `none` / `builtin[:n]` / `shared:name:size`。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `session_cache = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].session_timeout

**中文**：类型 `Option<Humantime>`。`ssl_session_timeout`（默认 5m）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
session_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].session_timeout` with type `Option<Humantime>` in the TOML schema. `ssl_session_timeout`（default 5m）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `session_timeout = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].session_tickets

**中文**：类型 `Option<bool>`。`ssl_session_tickets`（默认 on）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
session_tickets = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].session_tickets` with type `Option<bool>` in the TOML schema. `ssl_session_tickets`（default on）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `session_tickets = true` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].stapling

**中文**：类型 `Option<PathBuf>`。`ssl_stapling`: 预生成的 OCSP 响应 DER 文件。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
stapling = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].stapling` with type `Option<PathBuf>` in the TOML schema. `ssl_stapling`: 预生成的 OCSP 响应 DER 文件。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `stapling = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].stapling_refresh

**中文**：类型 `Option<Humantime>`。staple 后台刷新间隔: 重新读取 `stapling` 文件（不发起网络请求）。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
stapling_refresh = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].stapling_refresh` with type `Option<Humantime>` in the TOML schema. staple 后台刷新间隔: 重新读取 `stapling` 文件（不发起网络请求）。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `stapling_refresh = "<value>"` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [tls].stapling_verify

**中文**：类型 `Option<bool>`。`ssl_stapling_verify`: 为 staple 做签名/证书链/新鲜度校验（默认 off）。 打开时必须同时配置 `trusted_certificate`, 否则启动期报错。 该字段属于 `tls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[tls]
stapling_verify = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[tls].stapling_verify` with type `Option<bool>` in the TOML schema. `ssl_stapling_verify`: 为 staple 做签名/certificate链/新鲜度校验（default off）。 打开时必须同时配置 `trusted_certificate`, 否则启动期报错。 It belongs to the `tls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `stapling_verify = true` under `[tls]`. Unknown keys are rejected by `deny_unknown_fields`.


