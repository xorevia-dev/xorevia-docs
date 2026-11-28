---
title: 配置项逐字段详解 · 第 1 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 201
---

# 配置项逐字段详解 · 第 1 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [error_page].rules

**中文**：类型 `Vec<ErrorPageRule>`。`[[error_page.rules]]` 列表。 该字段属于 `error_page` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[error_page]
rules = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[error_page].rules` with type `Vec<ErrorPageRule>` in the TOML schema. `[[error_page.rules]]` 列表。 It belongs to the `error_page` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `rules = []` under `[error_page]`. Unknown keys are rejected by `deny_unknown_fields`.


### [error_page].fallback

**中文**：类型 `Option<String>`。未列出状态码的统一回落页。 该字段属于 `error_page` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[error_page]
fallback = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[error_page].fallback` with type `Option<String>` in the TOML schema. 未列出状态码的统一回落页。 It belongs to the `error_page` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `fallback = "<value>"` under `[error_page]`. Unknown keys are rejected by `deny_unknown_fields`.


### [error_page].recursive

**中文**：类型 `Option<bool>`。`recursive_error_pages on\|off`（默认 false）。 该字段属于 `error_page` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[error_page]
recursive = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[error_page].recursive` with type `Option<bool>` in the TOML schema. `recursive_error_pages on\|off`（default false）。 It belongs to the `error_page` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `recursive = true` under `[error_page]`. Unknown keys are rejected by `deny_unknown_fields`.


### [errorpagerule].status

**中文**：类型 `u16`。命中的状态码（100-599）。 该字段属于 `errorpagerule` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[errorpagerule]
status = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[errorpagerule].status` with type `u16` in the TOML schema. 命中的状态码（100-599）。 It belongs to the `errorpagerule` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `status = "<value>"` under `[errorpagerule]`. Unknown keys are rejected by `deny_unknown_fields`.


### [errorpagerule].path

**中文**：类型 `String`。进程内路径（`/path`）或命名 location（`@name`）, 不能用外站 URL。 该字段属于 `errorpagerule` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[errorpagerule]
path = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[errorpagerule].path` with type `String` in the TOML schema. process内路径（`/path`）或命名 location（`@name`）, 不能用外站 URL。 It belongs to the `errorpagerule` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `path = "<value>"` under `[errorpagerule]`. Unknown keys are rejected by `deny_unknown_fields`.


### [errorpagerule].rewrite_status

**中文**：类型 `Option<u16>`。`error_page 404 =200 /ok.html` 的 `=200`；不写则保留原状态码。 该字段属于 `errorpagerule` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[errorpagerule]
rewrite_status = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[errorpagerule].rewrite_status` with type `Option<u16>` in the TOML schema. `error_page 404 =200 /ok.html` 的 `=200`；不写则保留原状态码。 It belongs to the `errorpagerule` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `rewrite_status = "<value>"` under `[errorpagerule]`. Unknown keys are rejected by `deny_unknown_fields`.


### [geo].tables

**中文**：类型 `Vec<GeoTable>`。见同名 TOML 字段的源码注释。 该字段属于 `geo` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[geo]
tables = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[geo].tables` with type `Vec<GeoTable>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `geo` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `tables = []` under `[geo]`. Unknown keys are rejected by `deny_unknown_fields`.


### [geotable].name

**中文**：类型 `String`。变量名（模板里写 `$name`）。 该字段属于 `geotable` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[geotable]
name = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[geotable].name` with type `String` in the TOML schema. variables名（模板里写 `$name`）。 It belongs to the `geotable` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `name = "<value>"` under `[geotable]`. Unknown keys are rejected by `deny_unknown_fields`.


### [geotable].key

**中文**：类型 `String`。键来源: `$remote_addr`（geo）或任意内置变量（map, 如 `$http_user_agent`）。 该字段属于 `geotable` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[geotable]
key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[geotable].key` with type `String` in the TOML schema. 键来源: `$remote_addr`（geo）或任意内置variables（map, 如 `$http_user_agent`）。 It belongs to the `geotable` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `key = "<value>"` under `[geotable]`. Unknown keys are rejected by `deny_unknown_fields`.


### [geotable].default

**中文**：类型 `String`。未命中时的值（必填: 省略 default 拿到空串是经典事故源）。 该字段属于 `geotable` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[geotable]
default = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[geotable].default` with type `String` in the TOML schema. 未命中时的值（必填: 省略 default 拿到空串是经典事故源）。 It belongs to the `geotable` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `default = "<value>"` under `[geotable]`. Unknown keys are rejected by `deny_unknown_fields`.


