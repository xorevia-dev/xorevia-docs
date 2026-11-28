---
title: 配置项逐字段详解 · 第 3 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 203
---

# 配置项逐字段详解 · 第 3 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [secure_link].md5

**中文**：类型 `Option<String>`。旧式 nginx `secure_link_md5` 模板（仅 `algorithm = "nginx-md5"`）。 该字段属于 `secure_link` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[secure_link]
md5 = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[secure_link].md5` with type `Option<String>` in the TOML schema. 旧式 nginx `secure_link_md5` 模板（仅 `algorithm = "nginx-md5"`）。 It belongs to the `secure_link` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `md5 = "<value>"` under `[secure_link]`. Unknown keys are rejected by `deny_unknown_fields`.


### [secure_link].prefix

**中文**：类型 `Option<String>`。只保护该路径前缀；省略 = 全站。 该字段属于 `secure_link` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[secure_link]
prefix = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[secure_link].prefix` with type `Option<String>` in the TOML schema. 只保护该路径前缀；省略 = 全站。 It belongs to the `secure_link` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `prefix = "<value>"` under `[secure_link]`. Unknown keys are rejected by `deny_unknown_fields`.


### [secure_link].invalid_status

**中文**：类型 `Option<u16>`。签名无效时的状态码, 默认 403。 该字段属于 `secure_link` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[secure_link]
invalid_status = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[secure_link].invalid_status` with type `Option<u16>` in the TOML schema. 签名无效时的状态码, default 403。 It belongs to the `secure_link` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `invalid_status = "<value>"` under `[secure_link]`. Unknown keys are rejected by `deny_unknown_fields`.


### [secure_link].expired_status

**中文**：类型 `Option<u16>`。签名有效但已过期时的状态码, 默认 410。 该字段属于 `secure_link` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[secure_link]
expired_status = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[secure_link].expired_status` with type `Option<u16>` in the TOML schema. 签名有效但已过期时的状态码, default 410。 It belongs to the `secure_link` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `expired_status = "<value>"` under `[secure_link]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].auth_http

**中文**：类型 `Option<String>`。`auth_http host:port/path`（**必填**；支持 http/https）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
auth_http = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].auth_http` with type `Option<String>` in the TOML schema. `auth_http host:port/path`（**必填**；支持 http/https）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `auth_http = "<value>"` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].auth_http_headers

**中文**：类型 `std::collections::BTreeMap<String`。`auth_http_header name value`（多对；写成 `[mail.auth_http_headers]` 表）。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
auth_http_headers = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].auth_http_headers` with type `std::collections::BTreeMap<String` in the TOML schema. `auth_http_header name value`（多对；写成 `[mail.auth_http_headers]` 表）。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `auth_http_headers = "<value>"` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].auth_http_ca

**中文**：类型 `Vec<PathBuf>`。HTTPS auth_http 的信任锚 PEM；可多次配置。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
auth_http_ca = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].auth_http_ca` with type `Vec<PathBuf>` in the TOML schema. HTTPS auth_http 的信任锚 PEM；可多次配置。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `auth_http_ca = []` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].allow_plaintext_auth_http

**中文**：类型 `Option<bool>`。显式允许非回环 HTTP auth_http；默认拒绝明文凭据链路。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
allow_plaintext_auth_http = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].allow_plaintext_auth_http` with type `Option<bool>` in the TOML schema. 显式允许非回环 HTTP auth_http；default拒绝明文凭据链路。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `allow_plaintext_auth_http = true` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].upstream_tls

**中文**：类型 `Option<String>`。上游凭据链路策略: loopback-plaintext / require-tls / allow-plaintext。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
upstream_tls = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].upstream_tls` with type `Option<String>` in the TOML schema. upstream凭据链路策略: loopback-plaintext / require-tls / allow-plaintext。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `upstream_tls = "<value>"` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mail].upstream_tls_ca

**中文**：类型 `Vec<PathBuf>`。上游 STARTTLS 的信任锚 PEM；require-tls 时必填。 该字段属于 `mail` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mail]
upstream_tls_ca = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mail].upstream_tls_ca` with type `Vec<PathBuf>` in the TOML schema. upstream STARTTLS 的信任锚 PEM；require-tls 时必填。 It belongs to the `mail` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `upstream_tls_ca = []` under `[mail]`. Unknown keys are rejected by `deny_unknown_fields`.


