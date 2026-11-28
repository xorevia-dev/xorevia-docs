---
title: 配置项逐字段详解 · 第 8 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 208
---

# 配置项逐字段详解 · 第 8 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [server].service_name

**中文**：类型 `Option<String>`。服务标识: `Server:` 头 / `/api/info` 的 service / 线程名前缀。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
service_name = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].service_name` with type `Option<String>` in the TOML schema. 服务标识: `Server:` 头 / `/api/info` 的 service / threads名前缀。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `service_name = "<value>"` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].server_name

**中文**：类型 `Option<String>`。nginx `server_name`（单站点进程只取首个名字）: `$server_name` 的取值。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
server_name = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].server_name` with type `Option<String>` in the TOML schema. nginx `server_name`（单站点process只取首个名字）: `$server_name` 的取值。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `server_name = "<value>"` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].server_header

**中文**：类型 `Option<bool>`。是否发 `Server:` 头（nginx `server_tokens off` 只隐藏版本, 这里是全关）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
server_header = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].server_header` with type `Option<bool>` in the TOML schema. 是否发 `Server:` 头（nginx `server_tokens off` 只隐藏版本, 这里是全关）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `server_header = true` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].charset

**中文**：类型 `Option<String>`。`charset utf-8;`（feature `charset`）: 只给文本响应补声明, 不重编码。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
charset = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].charset` with type `Option<String>` in the TOML schema. `charset utf-8;`（feature `charset`）: 只给文本响应补声明, 不重编码。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `charset = "<value>"` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].charset_types

**中文**：类型 `Option<Vec<String>>`。`charset_types`（feature `charset`）: 覆盖默认文本类型集合。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
charset_types = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].charset_types` with type `Option<Vec<String>>` in the TOML schema. `charset_types`（feature `charset`）: 覆盖default文本类型集合。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `charset_types = []` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].gunzip

**中文**：类型 `Option<bool>`。`gunzip on`（feature `gunzip`）: 客户端不接受 gzip 时解压上游表示。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
gunzip = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].gunzip` with type `Option<bool>` in the TOML schema. `gunzip on`（feature `gunzip`）: 客户端不接受 gzip 时解压upstream表示。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `gunzip = true` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].http2

**中文**：类型 `Option<bool>`。`listen ... http2`（feature `http2`）: TLS 端点协商 h2。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
http2 = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].http2` with type `Option<bool>` in the TOML schema. `listen ... http2`（feature `http2`）: TLS 端点协商 h2。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `http2 = true` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].http3

**中文**：类型 `Option<bool>`。`listen ... quic`（feature `http3`）: 在**每个 TLS 端点**的同端口开 UDP,  并下发 `Alt-Svc`。QUIC 强制 TLS 1.3, 因此必须有 `[tls]` 节。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
http3 = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].http3` with type `Option<bool>` in the TOML schema. `listen ... quic`（feature `http3`）: 在**每个 TLS 端点**的同端口开 UDP,  并下发 `Alt-Svc`。QUIC 强制 TLS 1.3, 因此必须有 `[tls]` 节。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `http3 = true` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].alt_svc

**中文**：类型 `Option<String>`。自定义 `Alt-Svc` 值（覆盖 http3 自动生成的 `h3=":<port>"; ma=86400`）。 典型场景: QUIC 端口由前置 LB 终结, 或 TLS 监听端口写 `0`（内核分配）。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
alt_svc = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].alt_svc` with type `Option<String>` in the TOML schema. 自定义 `Alt-Svc` 值（覆盖 http3 自动生成的 `h3=":<port>"; ma=86400`）。 典型场景: QUIC 端口由前置 LB 终结, 或 TLS 监听端口写 `0`（内核分配）。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `alt_svc = "<value>"` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


### [server].quic_retry

**中文**：类型 `Option<bool>`。`quic_retry on`（feature `http3`；nginx `quic_retry`, 默认 off）: 对新建 QUIC 连接的 Initial 回 Retry 包（HMAC 令牌 + 完整性标签）, 把地址验证 的成本从服务端挪给客户端, 抗源地址伪造的放大攻击。开启会增加一次往返。 该字段属于 `server` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[server]
quic_retry = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[server].quic_retry` with type `Option<bool>` in the TOML schema. `quic_retry on`（feature `http3`；nginx `quic_retry`, default off）: 对新建 QUIC connection的 Initial 回 Retry 包（HMAC token + 完整性标签）, 把地址验证 的成本从服务端挪给客户端, 抗源地址伪造的放大攻击。开启会增加一次往返。 It belongs to the `server` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `quic_retry = true` under `[server]`. Unknown keys are rejected by `deny_unknown_fields`.


