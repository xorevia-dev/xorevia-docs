---
title: 配置项逐字段详解 · 第 20 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 220
---

# 配置项逐字段详解 · 第 20 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [proxyserver].address

**中文**：类型 `String`。`host:port`（IPv6 写 `[::1]:9000`）；不带 scheme。 该字段属于 `proxyserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxyserver]
address = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxyserver].address` with type `String` in the TOML schema. `host:port`（IPv6 写 `[::1]:9000`）；不带 scheme。 It belongs to the `proxyserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `address = "<value>"` under `[proxyserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxyserver].weight

**中文**：类型 `Option<u32>`。权重（≥1；省略 = 1）。 该字段属于 `proxyserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxyserver]
weight = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxyserver].weight` with type `Option<u32>` in the TOML schema. 权重（≥1；省略 = 1）。 It belongs to the `proxyserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `weight = 1` under `[proxyserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxyserver].backup

**中文**：类型 `Option<bool>`。nginx `backup`: 主组全不可用时才启用。 该字段属于 `proxyserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxyserver]
backup = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxyserver].backup` with type `Option<bool>` in the TOML schema. nginx `backup`: 主组全不可用时才启用。 It belongs to the `proxyserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `backup = true` under `[proxyserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxyserver].down

**中文**：类型 `Option<bool>`。nginx `down`: 永久停用。 该字段属于 `proxyserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxyserver]
down = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxyserver].down` with type `Option<bool>` in the TOML schema. nginx `down`: 永久停用。 It belongs to the `proxyserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `down = true` under `[proxyserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxyserver].max_conns

**中文**：类型 `Option<u32>`。逐台 `max_conns`（0 = 不限；缺省回落组级）。 该字段属于 `proxyserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxyserver]
max_conns = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxyserver].max_conns` with type `Option<u32>` in the TOML schema. 逐台 `max_conns`（0 = 不限；缺省回落组级）。 It belongs to the `proxyserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_conns = 1` under `[proxyserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxyserver].max_fails

**中文**：类型 `Option<u32>`。逐台 `max_fails`（缺省回落组级）。 该字段属于 `proxyserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxyserver]
max_fails = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxyserver].max_fails` with type `Option<u32>` in the TOML schema. 逐台 `max_fails`（缺省回落组级）。 It belongs to the `proxyserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_fails = 1` under `[proxyserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxyserver].fail_timeout

**中文**：类型 `Option<Humantime>`。逐台 `fail_timeout`（缺省回落组级）。 该字段属于 `proxyserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxyserver]
fail_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxyserver].fail_timeout` with type `Option<Humantime>` in the TOML schema. 逐台 `fail_timeout`（缺省回落组级）。 It belongs to the `proxyserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `fail_timeout = "<value>"` under `[proxyserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].location

**中文**：类型 `String`。匹配模式（`prefix` / `exact` / `prefix_no_regex` / `regex` / `regex_ci` / `named`）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
location = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].location` with type `String` in the TOML schema. matching模式（`prefix` / `exact` / `prefix_no_regex` / `regex` / `regex_ci` / `named`）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `location = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].matcher

**中文**：类型 `LocationMatch`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
matcher = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].matcher` with type `LocationMatch` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `matcher = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].proxy_pass

**中文**：类型 `Option<String>`。HTTP 反代目标。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_pass = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].proxy_pass` with type `Option<String>` in the TOML schema. HTTP 反代目标。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_pass = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


