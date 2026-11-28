---
title: 配置项逐字段详解 · 第 7 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 207
---

# 配置项逐字段详解 · 第 7 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [server].max_headers

**中文**：类型 `Option<usize>`。头部行数上限（431）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
max_headers = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].max_headers` with type `Option<usize>` in the TOML schema. 头部行数上限（431）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_headers = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].max_line_bytes

**中文**：类型 `Option<usize>`。单行上限（431）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
max_line_bytes = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].max_line_bytes` with type `Option<usize>` in the TOML schema. 单行上限（431）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_line_bytes = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].max_uri_bytes

**中文**：类型 `Option<usize>`。URI 上限（414）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
max_uri_bytes = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].max_uri_bytes` with type `Option<usize>` in the TOML schema. URI 上限（414）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_uri_bytes = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].max_body_bytes

**中文**：类型 `Option<usize>`。报体上限（413, nginx `client_max_body_size`）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
max_body_bytes = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].max_body_bytes` with type `Option<usize>` in the TOML schema. 报体上限（413, nginx `client_max_body_size`）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_body_bytes = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].max_connections

**中文**：类型 `Option<usize>`。并发连接上限（超出拒连, nginx `worker_connections` 的连接预算语义）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
max_connections = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].max_connections` with type `Option<usize>` in the TOML schema. 并发connection上限（超出拒连, nginx `worker_connections` 的connection预算语义）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_connections = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].shutdown_timeout

**中文**：类型 `Option<Humantime>`。优雅关闭等待（systemd `TimeoutStopSec` 应配得比它大）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
shutdown_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].shutdown_timeout` with type `Option<Humantime>` in the TOML schema. 优雅关闭等待（systemd `TimeoutStopSec` 应配得比它大）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `shutdown_timeout = "<value>"` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].trust_proxy

**中文**：类型 `Option<bool>`。信任 `X-Forwarded-For`（nginx `set_real_ip_from` + `real_ip_header` 的简化布尔；只在可信反代之后开）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
trust_proxy = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].trust_proxy` with type `Option<bool>` in the TOML schema. 信任 `X-Forwarded-For`（nginx `set_real_ip_from` + `real_ip_header` 的简化布尔；只在可信反代之后开）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `trust_proxy = true` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].proxy_protocol

**中文**：类型 `Option<bool>`。连接开头是否有 PROXY protocol 头（nginx `listen ... proxy_protocol`）。 开启后**来自可信网段**的对端缺失/非法一律 400；只在明文监听上生效（TLS 监听见 agent/13）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
proxy_protocol = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].proxy_protocol` with type `Option<bool>` in the TOML schema. connection开头是否有 PROXY protocol 头（nginx `listen ... proxy_protocol`）。 开启后**来自可信网段**的对端缺失/非法一律 400；只在明文监听上生效（TLS 监听见 agent/13）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_protocol = true` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].proxy_protocol_trusted

**中文**：类型 `Vec<String>`。见同名 TOML 字段的源码注释。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
proxy_protocol_trusted = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].proxy_protocol_trusted` with type `Vec<String>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_protocol_trusted = []` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].dual_stack

**中文**：类型 `Option<bool>`。IPv6 监听是否同收 IPv4（nginx `listen [::]:80 ipv6only=off`；默认 off）。 显式下发 `IPV6_V6ONLY`, 不再跟随内核默认（两平台默认相反）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
dual_stack = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].dual_stack` with type `Option<bool>` in the TOML schema. IPv6 监听是否同收 IPv4（nginx `listen [::]:80 ipv6only=off`；default off）。 显式下发 `IPV6_V6ONLY`, 不再跟随内核default（两平台default相反）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `dual_stack = true` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


