---
title: 配置项逐字段详解 · 第 28 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 228
---

# 配置项逐字段详解 · 第 28 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [[stream.server]].tls

**中文**：类型 `Option<StreamTlsSection>`。`ssl` + `ssl_certificate` 终结（需要 feature `stream-tls`）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
tls = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].tls` with type `Option<StreamTlsSection>` in the TOML schema. `ssl` + `ssl_certificate` 终结（需要 feature `stream-tls`）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `tls = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamlimitreq].rate

**中文**：类型 `f64`。每秒许可（r/s）, 必须 > 0 且有限。 该字段属于 `streamlimitreq` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamlimitreq]
rate = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamlimitreq].rate` with type `f64` in the TOML schema. 每秒许可（r/s）, 必须 > 0 且有限。 It belongs to the `streamlimitreq` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `rate = "<value>"` under `[streamlimitreq]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamlimitreq].burst

**中文**：类型 `u32`。突发额度（桶容量）。 该字段属于 `streamlimitreq` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamlimitreq]
burst = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamlimitreq].burst` with type `u32` in the TOML schema. 突发额度（桶容量）。 It belongs to the `streamlimitreq` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `burst = 1` under `[streamlimitreq]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamaccesslog].path

**中文**：类型 `Option<PathBuf>`。落盘路径；省略 = stdout。 该字段属于 `streamaccesslog` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamaccesslog]
path = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamaccesslog].path` with type `Option<PathBuf>` in the TOML schema. 落盘路径；省略 = stdout。 It belongs to the `streamaccesslog` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `path = "<value>"` under `[streamaccesslog]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamaccesslog].format

**中文**：类型 `Option<String>`。格式串（`$remote_addr ...`）；省略 = `combined` 预设。 该字段属于 `streamaccesslog` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamaccesslog]
format = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamaccesslog].format` with type `Option<String>` in the TOML schema. 格式串（`$remote_addr ...`）；省略 = `combined` 预设。 It belongs to the `streamaccesslog` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `format = "<value>"` under `[streamaccesslog]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamsniroute].server_name

**中文**：类型 `String`。精确主机名或一级通配 `*.example.com`。 该字段属于 `streamsniroute` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamsniroute]
server_name = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamsniroute].server_name` with type `String` in the TOML schema. 精确主机名或一级通配 `*.example.com`。 It belongs to the `streamsniroute` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `server_name = "<value>"` under `[streamsniroute]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamsniroute].upstream

**中文**：类型 `String`。目标上游分组名。 该字段属于 `streamsniroute` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamsniroute]
upstream = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamsniroute].upstream` with type `String` in the TOML schema. 目标upstream分组名。 It belongs to the `streamsniroute` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `upstream = "<value>"` under `[streamsniroute]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamtls].cert

**中文**：类型 `PathBuf`。`ssl_certificate`（PEM）。 该字段属于 `streamtls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamtls]
cert = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamtls].cert` with type `PathBuf` in the TOML schema. `ssl_certificate`（PEM）。 It belongs to the `streamtls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `cert = "<value>"` under `[streamtls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamtls].key

**中文**：类型 `PathBuf`。`ssl_certificate_key`（PEM）。 该字段属于 `streamtls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamtls]
key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamtls].key` with type `PathBuf` in the TOML schema. `ssl_certificate_key`（PEM）。 It belongs to the `streamtls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `key = "<value>"` under `[streamtls]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamtls].allow_tls12

**中文**：类型 `Option<bool>`。是否允许 TLS 1.2（缺省沿用组件的 true, 与 nginx 默认协议一致）。 该字段属于 `streamtls` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamtls]
allow_tls12 = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamtls].allow_tls12` with type `Option<bool>` in the TOML schema. 是否允许 TLS 1.2（缺省沿用组件的 true, 与 nginx default协议一致）。 It belongs to the `streamtls` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `allow_tls12 = true` under `[streamtls]`. Unknown keys are rejected by `deny_unknown_fields`.


