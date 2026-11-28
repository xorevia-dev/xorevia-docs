---
title: 配置项逐字段详解 · 第 12 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 212
---

# 配置项逐字段详解 · 第 12 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [snientry].ciphers

**中文**：类型 `Option<String>`。见同名 TOML 字段的源码注释。 该字段属于 `snientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[snientry]
ciphers = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[snientry].ciphers` with type `Option<String>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `snientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `ciphers = "<value>"` under `[snientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [snientry].tls13_ciphersuites

**中文**：类型 `Option<String>`。见同名 TOML 字段的源码注释。 该字段属于 `snientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[snientry]
tls13_ciphersuites = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[snientry].tls13_ciphersuites` with type `Option<String>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `snientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `tls13_ciphersuites = "<value>"` under `[snientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [snientry].session_cache

**中文**：类型 `Option<String>`。见同名 TOML 字段的源码注释。 该字段属于 `snientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[snientry]
session_cache = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[snientry].session_cache` with type `Option<String>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `snientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `session_cache = "<value>"` under `[snientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [snientry].session_timeout

**中文**：类型 `Option<Humantime>`。见同名 TOML 字段的源码注释。 该字段属于 `snientry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[snientry]
session_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[snientry].session_timeout` with type `Option<Humantime>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `snientry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `session_timeout = "<value>"` under `[snientry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [governance].max_concurrency

**中文**：类型 `Option<usize>`。并发闸门许可数（超出 503）。 该字段属于 `governance` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[governance]
max_concurrency = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[governance].max_concurrency` with type `Option<usize>` in the TOML schema. 并发闸门许可数（超出 503）。 It belongs to the `governance` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_concurrency = 1` under `[governance]`. Unknown keys are rejected by `deny_unknown_fields`.


### [governance].request_timeout

**中文**：类型 `Option<Humantime>`。单请求处理预算（超时 408）。 该字段属于 `governance` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[governance]
request_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[governance].request_timeout` with type `Option<Humantime>` in the TOML schema. 单请求处理预算（timeout 408）。 It belongs to the `governance` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `request_timeout = "<value>"` under `[governance]`. Unknown keys are rejected by `deny_unknown_fields`.


### [governance].rate_limit_burst

**中文**：类型 `Option<u32>`。限流桶容量（突发）。 该字段属于 `governance` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[governance]
rate_limit_burst = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[governance].rate_limit_burst` with type `Option<u32>` in the TOML schema. rate limiting桶容量（突发）。 It belongs to the `governance` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `rate_limit_burst = 1` under `[governance]`. Unknown keys are rejected by `deny_unknown_fields`.


### [governance].rate_limit_refill

**中文**：类型 `Option<u32>`。限流每秒补充。 该字段属于 `governance` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[governance]
rate_limit_refill = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[governance].rate_limit_refill` with type `Option<u32>` in the TOML schema. rate limiting每秒补充。 It belongs to the `governance` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `rate_limit_refill = 1` under `[governance]`. Unknown keys are rejected by `deny_unknown_fields`.


### [governance].compress_min_size

**中文**：类型 `Option<usize>`。压缩门槛字节（feature `compress`）。 该字段属于 `governance` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[governance]
compress_min_size = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[governance].compress_min_size` with type `Option<usize>` in the TOML schema. compression门槛bytes（feature `compress`）。 It belongs to the `governance` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `compress_min_size = 1` under `[governance]`. Unknown keys are rejected by `deny_unknown_fields`.


### [governance].compress_quality

**中文**：类型 `Option<u32>`。压缩质量 0-11。 该字段属于 `governance` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[governance]
compress_quality = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[governance].compress_quality` with type `Option<u32>` in the TOML schema. compression质量 0-11。 It belongs to the `governance` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `compress_quality = 1` under `[governance]`. Unknown keys are rejected by `deny_unknown_fields`.


