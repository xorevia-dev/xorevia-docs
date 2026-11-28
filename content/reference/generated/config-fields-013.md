---
title: 配置项逐字段详解 · 第 13 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 213
---

# 配置项逐字段详解 · 第 13 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [governance].trace_slow_after

**中文**：类型 `Option<Humantime>`。慢请求告警阈值（feature `trace`）。 该字段属于 `governance` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[governance]
trace_slow_after = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[governance].trace_slow_after` with type `Option<Humantime>` in the TOML schema. 慢请求告警阈值（feature `trace`）。 It belongs to the `governance` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `trace_slow_after = "<value>"` under `[governance]`. Unknown keys are rejected by `deny_unknown_fields`.


### [governance].cors_allowed_origins

**中文**：类型 `Option<Vec<String>>`。业务 API 的显式 CORS Origin 白名单；缺省/空 = 关闭跨域。 诊断、面板与 MCP 路径不参与 CORS。 该字段属于 `governance` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[governance]
cors_allowed_origins = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[governance].cors_allowed_origins` with type `Option<Vec<String>>` in the TOML schema. 业务 API 的显式 CORS Origin 白名单；缺省/空 = 关闭跨域。 诊断、panel与 MCP 路径不参与 CORS。 It belongs to the `governance` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cors_allowed_origins = []` under `[governance]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].enabled

**中文**：类型 `bool`。是否挂静态引擎（独立版默认 false）。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
enabled = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].enabled` with type `bool` in the TOML schema. 是否挂static引擎（独立版default false）。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `enabled = true` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].root

**中文**：类型 `Option<PathBuf>`。磁盘根目录；缺省用源码树 `web/`。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
root = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].root` with type `Option<PathBuf>` in the TOML schema. 磁盘根目录；缺省用源码树 `web/`。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `root = "<value>"` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].memory_cache

**中文**：类型 `Option<u64>`。内存缓存字节上限。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
memory_cache = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].memory_cache` with type `Option<u64>` in the TOML schema. 内存cachebytes上限。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `memory_cache = 1` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].max_memory_file

**中文**：类型 `Option<u64>`。单文件进缓存的上限。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
max_memory_file = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].max_memory_file` with type `Option<u64>` in the TOML schema. 单文件进cache的上限。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_memory_file = 1` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].try_files

**中文**：类型 `Option<Vec<String>>`。`try_files` 候选链（nginx `try_files`）: `$uri` / `$uri/` / `$uri.html` / 字面 `/path` / 末尾 `=code`。写错的候选在启动期报错。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
try_files = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].try_files` with type `Option<Vec<String>>` in the TOML schema. `try_files` 候选链（nginx `try_files`）: `$uri` / `$uri/` / `$uri.html` / 字面 `/path` / 末尾 `=code`。写错的候选在启动期报错。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `try_files = []` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].random_index

**中文**：类型 `Option<bool>`。`random_index on`: 目录请求随机挑一个文件（先于 index 模块）。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
random_index = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].random_index` with type `Option<bool>` in the TOML schema. `random_index on`: 目录请求随机挑一个文件（先于 index 模块）。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `random_index = true` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].autoindex

**中文**：类型 `Option<bool>`。`autoindex on\|off`: 目录列表开关（默认 off, 与 nginx 一致）。 以前没有这个开关键, `autoindex_format` 永久空转（第九轮 5-4）。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
autoindex = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].autoindex` with type `Option<bool>` in the TOML schema. `autoindex on\|off`: 目录列表switch（default off, 与 nginx 一致）。 以前没有这个switch键, `autoindex_format` 永久空转（第九轮 5-4）。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `autoindex = true` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].autoindex_format

**中文**：类型 `Option<String>`。目录列表格式（nginx `autoindex_format`）: `html` / `xml` / `json` / `jsonp`。 与 `autoindex = true` 同用: 开关决定"有没有列表", 格式决定"列表长什么样"。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
autoindex_format = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].autoindex_format` with type `Option<String>` in the TOML schema. 目录列表格式（nginx `autoindex_format`）: `html` / `xml` / `json` / `jsonp`。 与 `autoindex = true` 同用: switch决定"有没有列表", 格式决定"列表长什么样"。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `autoindex_format = "<value>"` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


