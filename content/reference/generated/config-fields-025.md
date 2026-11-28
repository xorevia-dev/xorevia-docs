---
title: 配置项逐字段详解 · 第 25 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 225
---

# 配置项逐字段详解 · 第 25 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [[stream.upstream]].fail_timeout

**中文**：类型 `Option<Humantime>`。`fail_timeout=10s;`（缺省 10s）。 该字段属于 `stream.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
fail_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.upstream]].fail_timeout` with type `Option<Humantime>` in the TOML schema. `fail_timeout=10s;`（缺省 10s）。 It belongs to the `stream.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `fail_timeout = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.upstream]].server

**中文**：类型 `Vec<StreamUpstreamServer>`。`server HOST:PORT ...;` 列表。 该字段属于 `stream.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
server = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.upstream]].server` with type `Vec<StreamUpstreamServer>` in the TOML schema. `server HOST:PORT ...;` 列表。 It belongs to the `stream.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `server = []` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamupstreamserver].address

**中文**：类型 `String`。上游地址 `host:port`（主机名在连接时解析）。 该字段属于 `streamupstreamserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamupstreamserver]
address = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamupstreamserver].address` with type `String` in the TOML schema. upstream地址 `host:port`（主机名在connection时解析）。 It belongs to the `streamupstreamserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `address = "<value>"` under `[streamupstreamserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamupstreamserver].weight

**中文**：类型 `Option<u32>`。`weight=N;`（1..=1000, 缺省 1）。 该字段属于 `streamupstreamserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamupstreamserver]
weight = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamupstreamserver].weight` with type `Option<u32>` in the TOML schema. `weight=N;`（1..=1000, 缺省 1）。 It belongs to the `streamupstreamserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `weight = 1` under `[streamupstreamserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamupstreamserver].backup

**中文**：类型 `bool`。`backup;` 该字段属于 `streamupstreamserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamupstreamserver]
backup = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamupstreamserver].backup` with type `bool` in the TOML schema. `backup;` It belongs to the `streamupstreamserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `backup = true` under `[streamupstreamserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamupstreamserver].down

**中文**：类型 `bool`。`down;` 该字段属于 `streamupstreamserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamupstreamserver]
down = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamupstreamserver].down` with type `bool` in the TOML schema. `down;` It belongs to the `streamupstreamserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `down = true` under `[streamupstreamserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamupstreamserver].max_conns

**中文**：类型 `Option<usize>`。`max_conns=N;`（0 = 不限）。 该字段属于 `streamupstreamserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamupstreamserver]
max_conns = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamupstreamserver].max_conns` with type `Option<usize>` in the TOML schema. `max_conns=N;`（0 = 不限）。 It belongs to the `streamupstreamserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_conns = 1` under `[streamupstreamserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamupstreamserver].max_fails

**中文**：类型 `Option<u32>`。覆盖 upstream 级的 `max_fails`。 该字段属于 `streamupstreamserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamupstreamserver]
max_fails = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamupstreamserver].max_fails` with type `Option<u32>` in the TOML schema. 覆盖 upstream 级的 `max_fails`。 It belongs to the `streamupstreamserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_fails = 1` under `[streamupstreamserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [streamupstreamserver].fail_timeout

**中文**：类型 `Option<Humantime>`。覆盖 upstream 级的 `fail_timeout`。 该字段属于 `streamupstreamserver` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[streamupstreamserver]
fail_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[streamupstreamserver].fail_timeout` with type `Option<Humantime>` in the TOML schema. 覆盖 upstream 级的 `fail_timeout`。 It belongs to the `streamupstreamserver` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `fail_timeout = "<value>"` under `[streamupstreamserver]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[stream.server]].listen

**中文**：类型 `String`。`listen ADDR;` —— 必须是 `SocketAddr`（`0.0.0.0:12345` / `[::]:12345`）。 该字段属于 `stream.server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[stream]
listen = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[stream.server]].listen` with type `String` in the TOML schema. `listen ADDR;` —— 必须是 `SocketAddr`（`0.0.0.0:12345` / `[::]:12345`）。 It belongs to the `stream.server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `listen = "<value>"` under `[stream]`. Unknown keys are rejected by `deny_unknown_fields`.


