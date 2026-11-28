---
title: 配置项逐字段详解 · 第 5 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 205
---

# 配置项逐字段详解 · 第 5 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [mail].max_connections

**中文**：类型 `Option<usize>`。全局在途会话上限（默认不限；nginx `limit_conn` 属 stream, 语义不同）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
max_connections = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].max_connections` with type `Option<usize>` in the TOML schema. 全局在途会话上限（default不限；nginx `limit_conn` 属 stream, 语义不同）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_connections = 1` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].max_connections_per_ip

**中文**：类型 `Option<usize>`。单 IP 在途会话上限（默认不限）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
max_connections_per_ip = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].max_connections_per_ip` with type `Option<usize>` in the TOML schema. 单 IP 在途会话上限（default不限）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_connections_per_ip = 1` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].access_log

**中文**：类型 `Option<bool>`。是否记会话日志（默认 true, 对齐 nginx access_log 默认开启）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
access_log = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].access_log` with type `Option<bool>` in the TOML schema. 是否记会话logging（default true, 对齐 nginx access_log default开启）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `access_log = true` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].access_log_format

**中文**：类型 `Option<String>`。会话日志格式（`$mail_*` 变量；默认 nginx mail 预设）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
access_log_format = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].access_log_format` with type `Option<String>` in the TOML schema. 会话logging格式（`$mail_*` variables；default nginx mail 预设）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `access_log_format = "<value>"` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].access_log_path

**中文**：类型 `Option<PathBuf>`。会话日志落盘路径（None = stdout）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
access_log_path = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].access_log_path` with type `Option<PathBuf>` in the TOML schema. 会话logging落盘路径（None = stdout）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `access_log_path = "<value>"` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].listeners

**中文**：类型 `Vec<MailListener>`。监听端（`[[mail.listeners]]`）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
listeners = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].listeners` with type `Vec<MailListener>` in the TOML schema. 监听端（`[[mail.listeners]]`）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `listeners = []` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [maillistener].listen

**中文**：类型 `String`。`IP:端口`；只写端口（如 `110`）= `0.0.0.0:110`。 该字段属于 `maillistener` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[maillistener]
listen = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[maillistener].listen` with type `String` in the TOML schema. `IP:端口`；只写端口（如 `110`）= `0.0.0.0:110`。 It belongs to the `maillistener` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `listen = "<value>"` under `[maillistener]`. Unknown keys are rejected by `deny_unknown_fields`.


### [maillistener].protocol

**中文**：类型 `String`。`pop3` / `imap` / `smtp`（**必填**）。 该字段属于 `maillistener` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[maillistener]
protocol = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[maillistener].protocol` with type `String` in the TOML schema. `pop3` / `imap` / `smtp`（**必填**）。 It belongs to the `maillistener` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `protocol = "<value>"` under `[maillistener]`. Unknown keys are rejected by `deny_unknown_fields`.


### [maillistener].starttls

**中文**：类型 `Option<String>`。`off` / `on` / `only`（默认 `off`, nginx `starttls`）。 该字段属于 `maillistener` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[maillistener]
starttls = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[maillistener].starttls` with type `Option<String>` in the TOML schema. `off` / `on` / `only`（default `off`, nginx `starttls`）。 It belongs to the `maillistener` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `starttls = "<value>"` under `[maillistener]`. Unknown keys are rejected by `deny_unknown_fields`.


### [maillistener].cert

**中文**：类型 `Option<PathBuf>`。STARTTLS 证书（`starttls` 非 `off` 时必填）。 该字段属于 `maillistener` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[maillistener]
cert = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[maillistener].cert` with type `Option<PathBuf>` in the TOML schema. STARTTLS certificate（`starttls` 非 `off` 时必填）。 It belongs to the `maillistener` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cert = "<value>"` under `[maillistener]`. Unknown keys are rejected by `deny_unknown_fields`.


