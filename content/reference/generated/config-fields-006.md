---
title: 配置项逐字段详解 · 第 6 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 206
---

# 配置项逐字段详解 · 第 6 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [maillistener].key

**中文**：类型 `Option<PathBuf>`。STARTTLS 私钥（`starttls` 非 `off` 时必填）。 该字段属于 `maillistener` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[maillistener]
key = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[maillistener].key` with type `Option<PathBuf>` in the TOML schema. STARTTLS private key（`starttls` 非 `off` 时必填）。 It belongs to the `maillistener` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `key = "<value>"` under `[maillistener]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].listen

**中文**：类型 `Vec<String>`。监听地址列表（nginx `listen` 的多行形态）。空 = `127.0.0.1:8080`。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
listen = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].listen` with type `Vec<String>` in the TOML schema. listen address列表（nginx `listen` 的多行形态）。空 = `127.0.0.1:8080`。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `listen = []` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].worker_threads

**中文**：类型 `Option<usize>`。tokio 工作线程数（nginx `worker_processes`）。缺省 = CPU 数。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
worker_threads = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].worker_threads` with type `Option<usize>` in the TOML schema. tokio 工作threads数（nginx `worker_processes`）。缺省 = CPU 数。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `worker_threads = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].listeners

**中文**：类型 `Option<usize>`。每端点 accept 套接字数（nginx `worker_processes` + reuseport 的组合； 仅 Unix 且开启 `reuseport` feature 时 >1 可用, 否则启动期报错）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
listeners = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].listeners` with type `Option<usize>` in the TOML schema. 每端点 accept 套接字数（nginx `worker_processes` + reuseport 的组合； 仅 Unix 且开启 `reuseport` feature 时 >1 可用, 否则启动期报错）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `listeners = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].backlog

**中文**：类型 `Option<u32>`。listen backlog（nginx `listen backlog=`）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
backlog = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].backlog` with type `Option<u32>` in the TOML schema. listen backlog（nginx `listen backlog=`）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `backlog = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].read_timeout

**中文**：类型 `Option<Humantime>`。单请求读超时（nginx `client_body_timeout` / `client_header_timeout` 的合并口径）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
read_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].read_timeout` with type `Option<Humantime>` in the TOML schema. 单请求读timeout（nginx `client_body_timeout` / `client_header_timeout` 的合并口径）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `read_timeout = "<value>"` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].write_timeout

**中文**：类型 `Option<Humantime>`。单响应写超时（nginx `send_timeout`）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
write_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].write_timeout` with type `Option<Humantime>` in the TOML schema. 单响应写timeout（nginx `send_timeout`）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `write_timeout = "<value>"` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].keepalive_idle

**中文**：类型 `Option<Humantime>`。keep-alive 空闲超时（nginx `keepalive_timeout`）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
keepalive_idle = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].keepalive_idle` with type `Option<Humantime>` in the TOML schema. keep-alive 空闲timeout（nginx `keepalive_timeout`）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `keepalive_idle = "<value>"` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].max_keepalive_requests

**中文**：类型 `Option<usize>`。单连接最大请求数（nginx `keepalive_requests`）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
max_keepalive_requests = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].max_keepalive_requests` with type `Option<usize>` in the TOML schema. 单connection最大请求数（nginx `keepalive_requests`）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_keepalive_requests = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].max_head_bytes

**中文**：类型 `Option<usize>`。头部总字节上限（431）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
max_head_bytes = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].max_head_bytes` with type `Option<usize>` in the TOML schema. 头部总bytes上限（431）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_head_bytes = 1` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


