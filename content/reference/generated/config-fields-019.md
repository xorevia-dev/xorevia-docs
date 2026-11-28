---
title: 配置项逐字段详解 · 第 19 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 219
---

# 配置项逐字段详解 · 第 19 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [[proxy.upstream]].max_conns

**中文**：类型 `Option<u32>`。全组统一的最大并发（`max_conns`；0 = 不限）。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
max_conns = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].max_conns` with type `Option<u32>` in the TOML schema. 全组统一的最大并发（`max_conns`；0 = 不限）。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_conns = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].max_fails

**中文**：类型 `Option<u32>`。全组统一的连续失败阈值（受控偏差: nginx 为逐台）。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
max_fails = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].max_fails` with type `Option<u32>` in the TOML schema. 全组统一的连续失败阈值（受控偏差: nginx 为逐台）。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_fails = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].fail_timeout

**中文**：类型 `Option<Humantime>`。全组统一的摘除冷却（组级缺省；逐台可覆盖）。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
fail_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].fail_timeout` with type `Option<Humantime>` in the TOML schema. 全组统一的摘除冷却（组级缺省；逐台可覆盖）。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `fail_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].keepalive

**中文**：类型 `Option<u32>`。`keepalive N`: 连接池里**每个上游地址**最多缓存的空闲连接数。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
keepalive = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].keepalive` with type `Option<u32>` in the TOML schema. `keepalive N`: connection池里**每个upstream地址**最多cache的空闲connection数。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `keepalive = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].keepalive_timeout

**中文**：类型 `Option<Humantime>`。`keepalive_timeout T`: 空闲连接在池里的最长存活时间。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
keepalive_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].keepalive_timeout` with type `Option<Humantime>` in the TOML schema. `keepalive_timeout T`: 空闲connection在池里的最长存活时间。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `keepalive_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].keepalive_requests

**中文**：类型 `Option<u32>`。`keepalive_requests N`: 单条连接承载的请求数上限（达到即关闭, 不再复用）。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
keepalive_requests = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].keepalive_requests` with type `Option<u32>` in the TOML schema. `keepalive_requests N`: 单条connection承载的请求数上限（达到即关闭, 不再复用）。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `keepalive_requests = 1` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].zone

**中文**：类型 `Option<String>`。`zone NAME SIZE`: 接受并校验语法；单进程无共享内存, 状态本就是进程级唯一。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
zone = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].zone` with type `Option<String>` in the TOML schema. `zone NAME SIZE`: 接受并校验语法；单process无共享内存, 状态本就是process级唯一。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `zone = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].resolver

**中文**：类型 `Option<String>`。nginx `resolver`: 显式 DNS 服务器（`ip[:port]`, 空格分隔；缺省端口 53）。 缺省 = 拨号时走系统解析器。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
resolver = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].resolver` with type `Option<String>` in the TOML schema. nginx `resolver`: 显式 DNS 服务器（`ip[:port]`, 空格分隔；缺省端口 53）。 缺省 = 拨号时走系统解析器。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `resolver = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].resolver_timeout

**中文**：类型 `Option<Humantime>`。`resolver_timeout`: 单次 DNS 查询时长（缺省 5s, 与 nginx 一致）。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
resolver_timeout = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].resolver_timeout` with type `Option<Humantime>` in the TOML schema. `resolver_timeout`: 单次 DNS 查询时长（缺省 5s, 与 nginx 一致）。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `resolver_timeout = "<value>"` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


### [[proxy.upstream]].servers

**中文**：类型 `Vec<ProxyServer>`。见同名 TOML 字段的源码注释。 该字段属于 `proxy.upstream` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[proxy]
servers = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[[proxy.upstream]].servers` with type `Vec<ProxyServer>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `proxy.upstream` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `servers = []` under `[proxy]`. Unknown keys are rejected by `deny_unknown_fields`.


