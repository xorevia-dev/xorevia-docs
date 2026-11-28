---
title: 配置项逐字段详解 · 第 15 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 215
---

# 配置项逐字段详解 · 第 15 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [log].level

**中文**：类型 `Option<String>`。`error\|warn\|info\|debug\|trace`, 默认 `info`。 该字段属于 `log` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[log]
level = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[log].level` with type `Option<String>` in the TOML schema. `error\|warn\|info\|debug\|trace`, default `info`。 It belongs to the `log` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `level = "<value>"` under `[log]`. Unknown keys are rejected by `deny_unknown_fields`.


### [log].access_log_format

**中文**：类型 `Option<String>`。访问日志格式（feature `access-log`；None = 内置机器可读格式）。 该字段属于 `log` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[log]
access_log_format = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[log].access_log_format` with type `Option<String>` in the TOML schema. 访问logging格式（feature `access-log`；None = 内置机器可读格式）。 It belongs to the `log` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `access_log_format = "<value>"` under `[log]`. Unknown keys are rejected by `deny_unknown_fields`.


### [log].access_log_path

**中文**：类型 `Option<PathBuf>`。访问日志落盘路径（nginx `access_log /path`；None = stdout）。 该字段属于 `log` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[log]
access_log_path = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[log].access_log_path` with type `Option<PathBuf>` in the TOML schema. 访问logging落盘路径（nginx `access_log /path`；None = stdout）。 It belongs to the `log` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `access_log_path = "<value>"` under `[log]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxycache].path

**中文**：类型 `Option<PathBuf>`。缓存目录（必填）。 该字段属于 `proxycache` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxycache]
path = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxycache].path` with type `Option<PathBuf>` in the TOML schema. cache目录（必填）。 It belongs to the `proxycache` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `path = "<value>"` under `[proxycache]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxycache].levels

**中文**：类型 `Option<String>`。`levels=1:2` 目录分级（只接受 `n[:n[:n]]`, 每级 1..=2）。 该字段属于 `proxycache` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxycache]
levels = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxycache].levels` with type `Option<String>` in the TOML schema. `levels=1:2` 目录分级（只接受 `n[:n[:n]]`, 每级 1..=2）。 It belongs to the `proxycache` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `levels = "<value>"` under `[proxycache]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxycache].inactive

**中文**：类型 `Option<Humantime>`。`inactive=10m`: 超过该时长未访问的条目可被清理。 该字段属于 `proxycache` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxycache]
inactive = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxycache].inactive` with type `Option<Humantime>` in the TOML schema. `inactive=10m`: 超过该时长未访问的条目可被清理。 It belongs to the `proxycache` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `inactive = "<value>"` under `[proxycache]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxycache].max_size

**中文**：类型 `Option<ByteSize>`。`max_size=1g`: 磁盘占用上限。 该字段属于 `proxycache` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxycache]
max_size = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxycache].max_size` with type `Option<ByteSize>` in the TOML schema. `max_size=1g`: 磁盘占用上限。 It belongs to the `proxycache` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_size = "<value>"` under `[proxycache]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxycache].min_free

**中文**：类型 `Option<ByteSize>`。`min_free=…`: 磁盘保留空间（低于该值停止写入）。 该字段属于 `proxycache` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxycache]
min_free = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxycache].min_free` with type `Option<ByteSize>` in the TOML schema. `min_free=…`: 磁盘保留空间（低于该值停止写入）。 It belongs to the `proxycache` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `min_free = "<value>"` under `[proxycache]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxycache].keys_zone

**中文**：类型 `Option<String>`。`keys_zone=name:size`: 接受并校验语法；单进程无共享内存, 不参与实现。 该字段属于 `proxycache` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxycache]
keys_zone = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxycache].keys_zone` with type `Option<String>` in the TOML schema. `keys_zone=name:size`: 接受并校验语法；单process无共享内存, 不参与实现。 It belongs to the `proxycache` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `keys_zone = "<value>"` under `[proxycache]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxycache].use_temp_path

**中文**：类型 `Option<bool>`。`use_temp_path=off`: 本实现无临时文件, 接受 `off`（`on` 启动期报错）。 该字段属于 `proxycache` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxycache]
use_temp_path = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxycache].use_temp_path` with type `Option<bool>` in the TOML schema. `use_temp_path=off`: 本实现无临时文件, 接受 `off`（`on` 启动期报错）。 It belongs to the `proxycache` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `use_temp_path = true` under `[proxycache]`. Unknown keys are rejected by `deny_unknown_fields`.


