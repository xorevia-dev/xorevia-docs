---
title: 配置项逐字段详解 · 第 22 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 222
---

# 配置项逐字段详解 · 第 22 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [[proxy.route]].proxy_buffer_size

**中文**：类型 `Option<ByteSize>`。`proxy_buffer_size`: 响应头缓冲区上限（字节）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_buffer_size = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].proxy_buffer_size` with type `Option<ByteSize>` in the TOML schema. `proxy_buffer_size`: response header缓冲区上限（bytes）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_buffer_size = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].proxy_buffers

**中文**：类型 `Option<String>`。`proxy_buffers N SIZE`: 只取 SIZE（N 无对应池化, 见模块文档）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_buffers = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].proxy_buffers` with type `Option<String>` in the TOML schema. `proxy_buffers N SIZE`: 只取 SIZE（N 无对应池化, 见模块文档）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_buffers = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].proxy_busy_buffers_size

**中文**：类型 `Option<ByteSize>`。`proxy_busy_buffers_size`: 字节；与 `proxy_buffers` 同时出现时优先。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_busy_buffers_size = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].proxy_busy_buffers_size` with type `Option<ByteSize>` in the TOML schema. `proxy_busy_buffers_size`: bytes；与 `proxy_buffers` 同时出现时优先。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_busy_buffers_size = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].proxy_next_upstream

**中文**：类型 `Vec<String>`。`proxy_next_upstream`（多指令累加）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_next_upstream = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].proxy_next_upstream` with type `Vec<String>` in the TOML schema. `proxy_next_upstream`（多指令累加）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_next_upstream = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].proxy_next_upstream_tries

**中文**：类型 `Option<u32>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_next_upstream_tries = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].proxy_next_upstream_tries` with type `Option<u32>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_next_upstream_tries = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].proxy_next_upstream_timeout

**中文**：类型 `Option<Humantime>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_next_upstream_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].proxy_next_upstream_timeout` with type `Option<Humantime>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_next_upstream_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].proxy_redirect

**中文**：类型 `Option<String>`。`proxy_redirect`（`off` / `default` / `"from to"`）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_redirect = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].proxy_redirect` with type `Option<String>` in the TOML schema. `proxy_redirect`（`off` / `default` / `"from to"`）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_redirect = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].cache

**中文**：类型 `Option<bool>`。`proxy_cache on\|off`（缺省 = `[proxy.cache]` 存在时默认开启）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].cache` with type `Option<bool>` in the TOML schema. `proxy_cache on\|off`（缺省 = `[proxy.cache]` 存在时default开启）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache = true` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].cache_key

**中文**：类型 `Option<String>`。`proxy_cache_key`。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].cache_key` with type `Option<String>` in the TOML schema. `proxy_cache_key`。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_key = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.route]].cache_valid

**中文**：类型 `Vec<String>`。`proxy_cache_valid`（多指令累加, 形如 `"200 302 10m"`）。 该字段属于 `proxy.route` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
cache_valid = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.route]].cache_valid` with type `Vec<String>` in the TOML schema. `proxy_cache_valid`（多指令累加, 形如 `"200 302 10m"`）。 It belongs to the `proxy.route` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cache_valid = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


