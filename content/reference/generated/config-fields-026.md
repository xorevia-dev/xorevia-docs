---
title: 配置项逐字段详解 · 第 26 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 226
---

# 配置项逐字段详解 · 第 26 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [[stream.server]].udp

**中文**：类型 `bool`。`listen ADDR udp;` 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
udp = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].udp` with type `bool` in the TOML schema. `listen ADDR udp;` It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `udp = true` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].proxy_pass

**中文**：类型 `Option<String>`。`proxy_pass HOST:PORT;`（与 `upstream` 二选一, 必填其一）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
proxy_pass = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].proxy_pass` with type `Option<String>` in the TOML schema. `proxy_pass HOST:PORT;`（与 `upstream` 二选一, 必填其一）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_pass = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].upstream

**中文**：类型 `Option<String>`。`proxy_pass NAME;`（引用 `[[stream.upstream]]`）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
upstream = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].upstream` with type `Option<String>` in the TOML schema. `proxy_pass NAME;`（引用 `[[stream.upstream]]`）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `upstream = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].proxy_timeout

**中文**：类型 `Option<Humantime>`。`proxy_timeout 10m;`（默认 600s）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
proxy_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].proxy_timeout` with type `Option<Humantime>` in the TOML schema. `proxy_timeout 10m;`（default 600s）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_timeout = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].proxy_connect_timeout

**中文**：类型 `Option<Humantime>`。`proxy_connect_timeout 60s;`（默认 60s）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
proxy_connect_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].proxy_connect_timeout` with type `Option<Humantime>` in the TOML schema. `proxy_connect_timeout 60s;`（default 60s）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_connect_timeout = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].proxy_buffer_size

**中文**：类型 `Option<usize>`。`proxy_buffer_size 16k;`（字节整数, 默认 16384, 下限 1024）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
proxy_buffer_size = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].proxy_buffer_size` with type `Option<usize>` in the TOML schema. `proxy_buffer_size 16k;`（bytes整数, default 16384, 下限 1024）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_buffer_size = 1` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].proxy_protocol

**中文**：类型 `bool`。`listen ... proxy_protocol;`（入站先读 PROXY 头）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
proxy_protocol = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].proxy_protocol` with type `bool` in the TOML schema. `listen ... proxy_protocol;`（入站先读 PROXY 头）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_protocol = true` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].proxy_protocol_trusted

**中文**：类型 `Vec<String>`。允许声明 PROXY 头的直连对端网段（`proxy_protocol_trusted = ["10.0.0.0/8"]`）。 开启 proxy_protocol 时必须至少配一段, 否则启动期报错。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
proxy_protocol_trusted = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].proxy_protocol_trusted` with type `Vec<String>` in the TOML schema. 允许声明 PROXY 头的直连对端网段（`proxy_protocol_trusted = ["10.0.0.0/8"]`）。 开启 proxy_protocol 时必须至少配一段, 否则启动期报错。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_protocol_trusted = []` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].proxy_protocol_out

**中文**：类型 `Option<String>`。`proxy_protocol on;`（出站发 PROXY 头）: `off`（默认）/ `v1` / `v2`。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
proxy_protocol_out = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].proxy_protocol_out` with type `Option<String>` in the TOML schema. `proxy_protocol on;`（出站发 PROXY 头）: `off`（default）/ `v1` / `v2`。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_protocol_out = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].ssl_preread

**中文**：类型 `bool`。`ssl_preread on;` 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
ssl_preread = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].ssl_preread` with type `bool` in the TOML schema. `ssl_preread on;` It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `ssl_preread = true` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


