---
title: 配置项逐字段详解 · 第 18 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 218
---

# 配置项逐字段详解 · 第 18 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [proxy].no_cache

**中文**：类型 `Vec<String>`。节级默认 `proxy_no_cache`。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
no_cache = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].no_cache` with type `Vec<String>` in the TOML schema. 节级default `proxy_no_cache`。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `no_cache = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].cache_methods

**中文**：类型 `Option<Vec<String>>`。节级默认 `proxy_cache_methods`。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_methods = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].cache_methods` with type `Option<Vec<String>>` in the TOML schema. 节级default `proxy_cache_methods`。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_methods = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].cache_min_uses

**中文**：类型 `Option<u32>`。节级默认 `proxy_cache_min_uses`。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_min_uses = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].cache_min_uses` with type `Option<u32>` in the TOML schema. 节级default `proxy_cache_min_uses`。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_min_uses = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].cache_lock

**中文**：类型 `Option<bool>`。节级默认 `proxy_cache_lock`。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_lock = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].cache_lock` with type `Option<bool>` in the TOML schema. 节级default `proxy_cache_lock`。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_lock = true` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].cache_revalidate

**中文**：类型 `Option<bool>`。节级默认 `proxy_cache_revalidate`。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_revalidate = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].cache_revalidate` with type `Option<bool>` in the TOML schema. 节级default `proxy_cache_revalidate`。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_revalidate = true` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].upstreams

**中文**：类型 `Vec<ProxyUpstream>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
upstreams = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].upstreams` with type `Vec<ProxyUpstream>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `upstreams = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].routes

**中文**：类型 `Vec<ProxyRoute>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
routes = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].routes` with type `Vec<ProxyRoute>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `routes = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].name

**中文**：类型 `String`。分组名（route 里的 `http://<name>` 引用它）。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
name = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].name` with type `String` in the TOML schema. 分组名（route 里的 `http://<name>` 引用它）。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `name = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].algorithm

**中文**：类型 `Option<String>`。`round_robin` / `least_conn` / `ip_hash` / `hash`。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
algorithm = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].algorithm` with type `Option<String>` in the TOML schema. `round_robin` / `least_conn` / `ip_hash` / `hash`。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `algorithm = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].hash_key

**中文**：类型 `Option<String>`。`hash` 的键（`$remote_addr` / `$uri` / `$http_<name>`）。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
hash_key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].hash_key` with type `Option<String>` in the TOML schema. `hash` 的键（`$remote_addr` / `$uri` / `$http_<name>`）。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `hash_key = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


