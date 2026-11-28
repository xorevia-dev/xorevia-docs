---
title: 配置项逐字段详解 · 第 23 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 223
---

# 配置项逐字段详解 · 第 23 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [[proxy.route]].cache_bypass

**中文**：类型 `Vec<String>`。`proxy_cache_bypass`（变量非空即绕过）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_bypass = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].cache_bypass` with type `Vec<String>` in the TOML schema. `proxy_cache_bypass`（variables非空即绕过）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_bypass = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].no_cache

**中文**：类型 `Vec<String>`。`proxy_no_cache`（变量非空即不缓存）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
no_cache = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].no_cache` with type `Vec<String>` in the TOML schema. `proxy_no_cache`（variables非空即不cache）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `no_cache = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].cache_methods

**中文**：类型 `Option<Vec<String>>`。`proxy_cache_methods`（`GET HEAD POST`）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_methods = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].cache_methods` with type `Option<Vec<String>>` in the TOML schema. `proxy_cache_methods`（`GET HEAD POST`）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_methods = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].cache_min_uses

**中文**：类型 `Option<u32>`。`proxy_cache_min_uses`。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_min_uses = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].cache_min_uses` with type `Option<u32>` in the TOML schema. `proxy_cache_min_uses`。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_min_uses = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].cache_lock

**中文**：类型 `Option<bool>`。`proxy_cache_lock`。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_lock = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].cache_lock` with type `Option<bool>` in the TOML schema. `proxy_cache_lock`。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_lock = true` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].cache_revalidate

**中文**：类型 `Option<bool>`。`proxy_cache_revalidate`。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_revalidate = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].cache_revalidate` with type `Option<bool>` in the TOML schema. `proxy_cache_revalidate`。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_revalidate = true` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].cache_purge

**中文**：类型 `Option<String>`。`proxy_cache_purge`: `PURGE` 请求命中该条件（变量非空）时删除本键条目。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_purge = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].cache_purge` with type `Option<String>` in the TOML schema. `proxy_cache_purge`: `PURGE` 请求命中该条件（variables非空）时删除本键条目。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_purge = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].slice

**中文**：类型 `Option<String>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
slice = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].slice` with type `Option<String>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `slice = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].slice_start_arg

**中文**：类型 `Option<String>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
slice_start_arg = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].slice_start_arg` with type `Option<String>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `slice_start_arg = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].rewrites

**中文**：类型 `Option<std::sync::Arc<dyn xorevia::location::PreDispatch>>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
rewrites = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].rewrites` with type `Option<std::sync::Arc<dyn xorevia::location::PreDispatch>>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `rewrites = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


