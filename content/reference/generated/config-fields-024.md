---
title: 配置项逐字段详解 · 第 24 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 224
---

# 配置项逐字段详解 · 第 24 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [proxytls].trust_root

**中文**：类型 `PathBuf`。PEM 根证书路径。 该字段属于 `proxytls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxytls]
trust_root = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxytls].trust_root` with type `PathBuf` in the TOML schema. PEM 根certificate路径。 It belongs to the `proxytls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `trust_root = "<value>"` under `[proxytls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [passtarget].scheme

**中文**：类型 `String`。见同名 TOML 字段的源码注释。 该字段属于 `passtarget` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[passtarget]
scheme = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[passtarget].scheme` with type `String` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `passtarget` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `scheme = "<value>"` under `[passtarget]`. Unknown keys are rejected by `deny_unknown_fields`.


### [passtarget].host

**中文**：类型 `String`。分组名或 `host:port`。 该字段属于 `passtarget` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[passtarget]
host = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[passtarget].host` with type `String` in the TOML schema. 分组名或 `host:port`。 It belongs to the `passtarget` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `host = "<value>"` under `[passtarget]`. Unknown keys are rejected by `deny_unknown_fields`.


### [passtarget].uri

**中文**：类型 `Option<String>`。`proxy_pass` 的 URI 部分（不带前导 `/` 以外的语义处理, 原样使用）。 该字段属于 `passtarget` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[passtarget]
uri = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[passtarget].uri` with type `Option<String>` in the TOML schema. `proxy_pass` 的 URI 部分（不带前导 `/` 以外的语义处理, 原样使用）。 It belongs to the `passtarget` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `uri = "<value>"` under `[passtarget]`. Unknown keys are rejected by `deny_unknown_fields`.


### [stream].upstream

**中文**：类型 `Vec<StreamUpstreamSection>`。`[[stream.upstream]]`: 命名上游分组（可被 `proxy_pass` / SNI 路由引用）。 该字段属于 `stream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
upstream = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[stream].upstream` with type `Vec<StreamUpstreamSection>` in the TOML schema. `[[stream.upstream]]`: 命名upstream分组（可被 `proxy_pass` / SNI routing引用）。 It belongs to the `stream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `upstream = []` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [stream].server

**中文**：类型 `Vec<StreamServerSection>`。`[[stream.server]]`: 一个 listen 块。 该字段属于 `stream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
server = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[stream].server` with type `Vec<StreamServerSection>` in the TOML schema. `[[stream.server]]`: 一个 listen 块。 It belongs to the `stream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `server = []` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.upstream]].name

**中文**：类型 `String`。上游分组名（`proxy_pass NAME;` 引用）。 该字段属于 `stream.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
name = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.upstream]].name` with type `String` in the TOML schema. upstream分组名（`proxy_pass NAME;` 引用）。 It belongs to the `stream.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `name = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.upstream]].algorithm

**中文**：类型 `Option<String>`。`round_robin`（默认）/ `least_conn` / `ip_hash` / `hash`。 该字段属于 `stream.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
algorithm = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.upstream]].algorithm` with type `Option<String>` in the TOML schema. `round_robin`（default）/ `least_conn` / `ip_hash` / `hash`。 It belongs to the `stream.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `algorithm = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.upstream]].hash_key

**中文**：类型 `Option<String>`。`algorithm = "hash"` 的键: `$remote_addr` / `$ssl_preread_server_name` / 字面常量。 该字段属于 `stream.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
hash_key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.upstream]].hash_key` with type `Option<String>` in the TOML schema. `algorithm = "hash"` 的键: `$remote_addr` / `$ssl_preread_server_name` / 字面常量。 It belongs to the `stream.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `hash_key = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.upstream]].max_fails

**中文**：类型 `Option<u32>`。`max_fails=N;`（upstream 级默认, 缺省 1）。 该字段属于 `stream.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
max_fails = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.upstream]].max_fails` with type `Option<u32>` in the TOML schema. `max_fails=N;`（upstream 级default, 缺省 1）。 It belongs to the `stream.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_fails = 1` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


