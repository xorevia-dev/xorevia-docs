---
title: 配置项逐字段详解 · 第 16 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 216
---

# 配置项逐字段详解 · 第 16 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [proxy].connect_timeout

**中文**：类型 `Option<Humantime>`。节级默认建连超时（nginx `proxy_connect_timeout`）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
connect_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].connect_timeout` with type `Option<Humantime>` in the TOML schema. 节级default建连timeout（nginx `proxy_connect_timeout`）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `connect_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].read_timeout

**中文**：类型 `Option<Humantime>`。节级默认读超时（nginx `proxy_read_timeout`）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
read_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].read_timeout` with type `Option<Humantime>` in the TOML schema. 节级default读timeout（nginx `proxy_read_timeout`）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `read_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].write_timeout

**中文**：类型 `Option<Humantime>`。节级默认写超时（nginx `proxy_send_timeout`）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
write_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].write_timeout` with type `Option<Humantime>` in the TOML schema. 节级default写timeout（nginx `proxy_send_timeout`）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `write_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].buffering

**中文**：类型 `Option<bool>`。节级默认缓冲开关（nginx `proxy_buffering`）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
buffering = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].buffering` with type `Option<bool>` in the TOML schema. 节级default缓冲switch（nginx `proxy_buffering`）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `buffering = true` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].max_response_bytes

**中文**：类型 `Option<usize>`。节级默认响应体上限（字节）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
max_response_bytes = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].max_response_bytes` with type `Option<usize>` in the TOML schema. 节级default响应体上限（bytes）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_response_bytes = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].http_version

**中文**：类型 `Option<String>`。节级默认版本（`1.0` / `1.1`）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
http_version = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].http_version` with type `Option<String>` in the TOML schema. 节级default版本（`1.0` / `1.1`）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `http_version = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].proxy_set_header

**中文**：类型 `BTreeMap<String`。节级默认 `proxy_set_header`（location 级整组覆盖, 口径同 nginx）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_set_header = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].proxy_set_header` with type `BTreeMap<String` in the TOML schema. 节级default `proxy_set_header`（location 级整组覆盖, 口径同 nginx）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_set_header = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].tls

**中文**：类型 `Option<ProxyTls>`。节级默认上游信任根（`proxy_ssl_trusted_certificate`）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
tls = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].tls` with type `Option<ProxyTls>` in the TOML schema. 节级defaultupstream信任根（`proxy_ssl_trusted_certificate`）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `tls = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].proxy_buffer_size

**中文**：类型 `Option<ByteSize>`。节级默认 `proxy_buffer_size`（响应头缓冲区上限, 字节）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_buffer_size = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].proxy_buffer_size` with type `Option<ByteSize>` in the TOML schema. 节级default `proxy_buffer_size`（response header缓冲区上限, bytes）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_buffer_size = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [proxy].proxy_buffers

**中文**：类型 `Option<String>`。节级默认 `proxy_buffers N SIZE`（只取 SIZE, 见模块文档）。 该字段属于 `proxy` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
proxy_buffers = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[proxy].proxy_buffers` with type `Option<String>` in the TOML schema. 节级default `proxy_buffers N SIZE`（只取 SIZE, 见模块文档）。 It belongs to the `proxy` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `proxy_buffers = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


