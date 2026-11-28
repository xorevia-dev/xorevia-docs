---
title: 配置项逐字段详解 · 第 21 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 221
---

# 配置项逐字段详解 · 第 21 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [[proxy.route]].grpc_pass

**中文**：类型 `Option<String>`。gRPC 反代目标。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
grpc_pass = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].grpc_pass` with type `Option<String>` in the TOML schema. gRPC 反代目标。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `grpc_pass = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].proxy_set_header

**中文**：类型 `BTreeMap<String`。覆盖节级默认的 `proxy_set_header`（非空即整组覆盖）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_set_header = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].proxy_set_header` with type `BTreeMap<String` in the TOML schema. 覆盖节级default的 `proxy_set_header`（非空即整组覆盖）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_set_header = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].connect_timeout

**中文**：类型 `Option<Humantime>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
connect_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].connect_timeout` with type `Option<Humantime>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `connect_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].read_timeout

**中文**：类型 `Option<Humantime>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
read_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].read_timeout` with type `Option<Humantime>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `read_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].write_timeout

**中文**：类型 `Option<Humantime>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
write_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].write_timeout` with type `Option<Humantime>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `write_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].buffering

**中文**：类型 `Option<bool>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
buffering = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].buffering` with type `Option<bool>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `buffering = true` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].max_response_bytes

**中文**：类型 `Option<usize>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
max_response_bytes = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].max_response_bytes` with type `Option<usize>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_response_bytes = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].max_request_body_bytes

**中文**：类型 `Option<usize>`。仅 gRPC: 请求体上限。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
max_request_body_bytes = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].max_request_body_bytes` with type `Option<usize>` in the TOML schema. 仅 gRPC: request body上限。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_request_body_bytes = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].http_version

**中文**：类型 `Option<String>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
http_version = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].http_version` with type `Option<String>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `http_version = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].tls

**中文**：类型 `Option<ProxyTls>`。上游信任根（https / grpcs 必填）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
tls = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].tls` with type `Option<ProxyTls>` in the TOML schema. upstream信任根（https / grpcs 必填）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `tls = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


