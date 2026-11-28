---
title: 配置项逐字段详解 · 第 27 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 227
---

# 配置项逐字段详解 · 第 27 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [[stream.server]].ssl_handshake_timeout

**中文**：类型 `Option<Humantime>`。`ssl_handshake_timeout 60s;` 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
ssl_handshake_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].ssl_handshake_timeout` with type `Option<Humantime>` in the TOML schema. `ssl_handshake_timeout 60s;` It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `ssl_handshake_timeout = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].preread_buffer_size

**中文**：类型 `Option<usize>`。`preread_buffer_size 16k;`（字节整数, 默认 16384）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
preread_buffer_size = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].preread_buffer_size` with type `Option<usize>` in the TOML schema. `preread_buffer_size 16k;`（bytes整数, default 16384）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `preread_buffer_size = 1` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].preread_timeout

**中文**：类型 `Option<Humantime>`。`preread_timeout 30s;` 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
preread_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].preread_timeout` with type `Option<Humantime>` in the TOML schema. `preread_timeout 30s;` It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `preread_timeout = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].access

**中文**：类型 `Vec<String>`。`allow` / `deny`, 顺序生效: `["allow 10.0.0.0/8", "deny all"]`。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
access = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].access` with type `Vec<String>` in the TOML schema. `allow` / `deny`, 顺序生效: `["allow 10.0.0.0/8", "deny all"]`。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `access = []` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].limit_conn

**中文**：类型 `Option<usize>`。`limit_conn addr N;` 的简化映射: 每 IP 在途连接上限。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
limit_conn = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].limit_conn` with type `Option<usize>` in the TOML schema. `limit_conn addr N;` 的简化映射: 每 IP 在途connection上限。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `limit_conn = 1` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].limit_req

**中文**：类型 `Option<StreamLimitReqSection>`。`limit_req zone=... burst=...;` 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
limit_req = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].limit_req` with type `Option<StreamLimitReqSection>` in the TOML schema. `limit_req zone=... burst=...;` It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `limit_req = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].access_log

**中文**：类型 `Option<StreamAccessLogSection>`。`access_log` / `log_format`。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
access_log = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].access_log` with type `Option<StreamAccessLogSection>` in the TOML schema. `access_log` / `log_format`。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `access_log = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].timezone_offset

**中文**：类型 `Option<String>`。`$time_local` 的时区秒数；也接受 `"+08:00"` 写法（默认 UTC）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
timezone_offset = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].timezone_offset` with type `Option<String>` in the TOML schema. `$time_local` 的时区秒数；也接受 `"+08:00"` 写法（default UTC）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `timezone_offset = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].sni_default

**中文**：类型 `Option<String>`。无 SNI 路由命中时的默认 upstream 名；省略则用 `proxy_pass`。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
sni_default = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].sni_default` with type `Option<String>` in the TOML schema. 无 SNI routing命中时的default upstream 名；省略则用 `proxy_pass`。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `sni_default = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].sni_route

**中文**：类型 `Vec<StreamSniRouteSection>`。`map $ssl_preread_server_name $backend` 的逐条映射。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
sni_route = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].sni_route` with type `Vec<StreamSniRouteSection>` in the TOML schema. `map $ssl_preread_server_name $backend` 的逐条映射。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `sni_route = []` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


