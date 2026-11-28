---
title: 配置项逐字段详解 · 第 2 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 202
---

# 配置项逐字段详解 · 第 2 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [geotable].entries

**中文**：类型 `Vec<GeoEntry>`。见同名 TOML 字段的源码注释。 该字段属于 `geotable` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[geotable]
entries = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[geotable].entries` with type `Vec<GeoEntry>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `geotable` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `entries = []` under `[geotable]`. Unknown keys are rejected by `deny_unknown_fields`.


### [geoentry].key

**中文**：类型 `String`。地址段（含 `/`）或精确字符串。 该字段属于 `geoentry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[geoentry]
key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[geoentry].key` with type `String` in the TOML schema. 地址段（含 `/`）或精确字符串。 It belongs to the `geoentry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `key = "<value>"` under `[geoentry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [geoentry].value

**中文**：类型 `String`。见同名 TOML 字段的源码注释。 该字段属于 `geoentry` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[geoentry]
value = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[geoentry].value` with type `String` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `geoentry` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `value = "<value>"` under `[geoentry]`. Unknown keys are rejected by `deny_unknown_fields`.


### [auth_basic].user_file

**中文**：类型 `PathBuf`。htpasswd 文件路径（**必填**: 没有它这一节没有意义）。 该字段属于 `auth_basic` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[auth_basic]
user_file = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[auth_basic].user_file` with type `PathBuf` in the TOML schema. htpasswd 文件路径（**必填**: 没有它这一节没有意义）。 It belongs to the `auth_basic` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `user_file = "<value>"` under `[auth_basic]`. Unknown keys are rejected by `deny_unknown_fields`.


### [auth_basic].realm

**中文**：类型 `Option<String>`。realm, 默认 `Restricted`。 该字段属于 `auth_basic` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[auth_basic]
realm = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[auth_basic].realm` with type `Option<String>` in the TOML schema. realm, default `Restricted`。 It belongs to the `auth_basic` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `realm = "<value>"` under `[auth_basic]`. Unknown keys are rejected by `deny_unknown_fields`.


### [auth].token

**中文**：类型 `Option<String>`。非回环监听时必填；配置后回环请求也必须携带相同 Bearer 令牌。 该字段属于 `auth` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[auth]
token = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[auth].token` with type `Option<String>` in the TOML schema. 非回环监听时必填；配置后回环请求也必须携带相同 Bearer token。 It belongs to the `auth` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `token = "<value>"` under `[auth]`. Unknown keys are rejected by `deny_unknown_fields`.


### [secure_link].algorithm

**中文**：类型 `Option<String>`。`hmac-sha256`（默认）或显式兼容值 `nginx-md5`。 该字段属于 `secure_link` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[secure_link]
algorithm = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[secure_link].algorithm` with type `Option<String>` in the TOML schema. `hmac-sha256`（default）或显式兼容值 `nginx-md5`。 It belongs to the `secure_link` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `algorithm = "<value>"` under `[secure_link]`. Unknown keys are rejected by `deny_unknown_fields`.


### [secure_link].expression

**中文**：类型 `String`。`secure_link $arg_sig,$arg_expires;` 的表达式。 该字段属于 `secure_link` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[secure_link]
expression = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[secure_link].expression` with type `String` in the TOML schema. `secure_link $arg_sig,$arg_expires;` 的表达式。 It belongs to the `secure_link` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `expression = "<value>"` under `[secure_link]`. Unknown keys are rejected by `deny_unknown_fields`.


### [secure_link].message

**中文**：类型 `Option<String>`。HMAC-SHA256 的待签名消息模板。 该字段属于 `secure_link` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[secure_link]
message = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[secure_link].message` with type `Option<String>` in the TOML schema. HMAC-SHA256 的待签名消息模板。 It belongs to the `secure_link` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `message = "<value>"` under `[secure_link]`. Unknown keys are rejected by `deny_unknown_fields`.


### [secure_link].secret

**中文**：类型 `Option<String>`。HMAC-SHA256 密钥；不会出现在 `Debug` 输出里。 该字段属于 `secure_link` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[secure_link]
secret = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[secure_link].secret` with type `Option<String>` in the TOML schema. HMAC-SHA256 密钥；不会出现在 `Debug` 输出里。 It belongs to the `secure_link` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `secret = "<value>"` under `[secure_link]`. Unknown keys are rejected by `deny_unknown_fields`.


