---
title: 配置项逐字段详解 · 第 4 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 204
---

# 配置项逐字段详解 · 第 4 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [mail].allow_plaintext_listeners

**中文**：类型 `Option<bool>`。显式允许公网监听端在 STARTTLS 前接收明文认证；默认要求 only。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
allow_plaintext_listeners = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].allow_plaintext_listeners` with type `Option<bool>` in the TOML schema. 显式允许公网监听端在 STARTTLS 前接收明文认证；default要求 only。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `allow_plaintext_listeners = true` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].auth_http_timeout

**中文**：类型 `Option<Humantime>`。`auth_http_timeout`（默认 60s）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
auth_http_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].auth_http_timeout` with type `Option<Humantime>` in the TOML schema. `auth_http_timeout`（default 60s）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `auth_http_timeout = "<value>"` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].timeout

**中文**：类型 `Option<Humantime>`。会话空闲超时（nginx `timeout`, 默认 60s）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].timeout` with type `Option<Humantime>` in the TOML schema. 会话空闲timeout（nginx `timeout`, default 60s）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `timeout = "<value>"` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].connect_timeout

**中文**：类型 `Option<Humantime>`。上游建连超时（本 crate 拓宽项, 默认 10s；nginx 复用 `timeout`）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
connect_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].connect_timeout` with type `Option<Humantime>` in the TOML schema. upstream建连timeout（本 crate 拓宽项, default 10s；nginx 复用 `timeout`）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `connect_timeout = "<value>"` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].server_name

**中文**：类型 `Option<String>`。问候语服务名（nginx `server_name`, 默认 `localhost`）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
server_name = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].server_name` with type `Option<String>` in the TOML schema. 问候语服务名（nginx `server_name`, default `localhost`）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `server_name = "<value>"` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].proxy_pass_error_message

**中文**：类型 `Option<bool>`。上游认证失败时把上游原文回给客户端 （nginx `proxy_pass_error_message`, 默认 false）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
proxy_pass_error_message = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].proxy_pass_error_message` with type `Option<bool>` in the TOML schema. upstream认证失败时把upstream原文回给客户端 （nginx `proxy_pass_error_message`, default false）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_pass_error_message = true` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].xclient

**中文**：类型 `Option<bool>`。SMTP 上游握手阶段发送 `XCLIENT`（nginx `xclient`, 默认 false）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
xclient = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].xclient` with type `Option<bool>` in the TOML schema. SMTP upstream握手阶段发送 `XCLIENT`（nginx `xclient`, default false）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `xclient = true` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].smtp_auth

**中文**：类型 `Option<bool>`。SMTP 是否接受 `AUTH`（默认 true；false 时 EHLO 不宣告 AUTH）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
smtp_auth = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].smtp_auth` with type `Option<bool>` in the TOML schema. SMTP 是否接受 `AUTH`（default true；false 时 EHLO 不宣告 AUTH）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `smtp_auth = true` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].max_errors

**中文**：类型 `Option<usize>`。会话内允许的协议错误次数（默认 1）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
max_errors = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].max_errors` with type `Option<usize>` in the TOML schema. 会话内允许的协议错误次数（default 1）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_errors = 1` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].max_line_bytes

**中文**：类型 `Option<usize>`。单行长度上限（默认 8 KiB）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
max_line_bytes = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].max_line_bytes` with type `Option<usize>` in the TOML schema. 单行长度上限（default 8 KiB）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_line_bytes = 1` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


