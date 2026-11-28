---
title: 配置项逐字段详解 · 第 14 组
description: 从配置源码逐字段提取的类型、语义、示例与校验规则（中英双语）
section: reference
order: 214
---

# 配置项逐字段详解 · 第 14 组

本文逐字段说明 Xorevia Atlas 的配置项。每条都来自 `src/config.rs`、`config/proxy.rs`、`config/stream.rs` 的真实字段与注释，不是泛泛而谈。中文为权威语义，English 为对照译文。

### [static].max_ranges

**中文**：类型 `Option<usize>`。单次请求最多服务多少个 Range 区间（nginx `max_ranges`；`0` = 完全忽略 Range）。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
max_ranges = 1
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].max_ranges` with type `Option<usize>` in the TOML schema. 单次请求最多服务多少个 Range 区间（nginx `max_ranges`；`0` = 完全忽略 Range）。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `max_ranges = 1` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].flv

**中文**：类型 `Option<bool>`。`flv;`: `.flv` 伪流式（`?start=<字节偏移>` 补 13 字节 FLV 头）。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
flv = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].flv` with type `Option<bool>` in the TOML schema. `flv;`: `.flv` 伪流式（`?start=<bytes偏移>` 补 13 bytes FLV 头）。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `flv = true` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].mp4

**中文**：类型 `Option<bool>`。`mp4;`: `.mp4` faststart 重排（`?start=0` 把 moov 挪到 mdat 前）。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
mp4 = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].mp4` with type `Option<bool>` in the TOML schema. `mp4;`: `.mp4` faststart 重排（`?start=0` 把 moov 挪到 mdat 前）。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `mp4 = true` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].image_filter

**中文**：类型 `Vec<String>`。见同名 TOML 字段的源码注释。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
image_filter = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].image_filter` with type `Vec<String>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `image_filter = []` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].image_filter_buffer

**中文**：类型 `Option<ByteSize>`。见同名 TOML 字段的源码注释。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
image_filter_buffer = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].image_filter_buffer` with type `Option<ByteSize>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `image_filter_buffer = "<value>"` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [static].image_filter_jpeg_quality

**中文**：类型 `Option<u8>`。见同名 TOML 字段的源码注释。 该字段属于 `static` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[static]
image_filter_jpeg_quality = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[static].image_filter_jpeg_quality` with type `Option<u8>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `static` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `image_filter_jpeg_quality = "<value>"` under `[static]`. Unknown keys are rejected by `deny_unknown_fields`.


### [panel].enabled

**中文**：类型 `Option<bool>`。是否挂 `/api/panel/**`（默认 false）。显式开启必须同时配置非空 `token`。 面板只允许回环对端可达（`PanelGuard`）, 远程访问请走 SSH 隧道。 该字段属于 `panel` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[panel]
enabled = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[panel].enabled` with type `Option<bool>` in the TOML schema. 是否挂 `/api/panel/**`（default false）。显式开启必须同时配置非空 `token`。 panel只允许回环对端可达（`PanelGuard`）, 远程访问请走 SSH 隧道。 It belongs to the `panel` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `enabled = true` under `[panel]`. Unknown keys are rejected by `deny_unknown_fields`.


### [panel].token

**中文**：类型 `Option<String>`。面板与 MCP 的 Bearer 令牌（`Authorization: Bearer <token>`）。  panel 或 MCP 显式开启时必填；回环判定之上再加常量时间校验。 令牌答对的非回环请求**仍然 403**——令牌是第二道闸不是替代品。 空/纯空白值在启动期报错；MCP 端点共用同一令牌。 该字段属于 `panel` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[panel]
token = "<value>"
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[panel].token` with type `Option<String>` in the TOML schema. panel与 MCP 的 Bearer token（`Authorization: Bearer <token>`）。  panel 或 MCP 显式开启时必填；回环判定之上再加常量时间校验。 token答对的非回环请求**仍然 403**——token是第二道闸不是替代品。 空/纯空白值在启动期报错；MCP 端点共用同一token。 It belongs to the `panel` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `token = "<value>"` under `[panel]`. Unknown keys are rejected by `deny_unknown_fields`.


### [panel].allowed_hosts

**中文**：类型 `Option<Vec<String>>`。见同名 TOML 字段的源码注释。 该字段属于 `panel` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[panel]
allowed_hosts = []
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[panel].allowed_hosts` with type `Option<Vec<String>>` in the TOML schema. 见同名 TOML 字段的源码注释。 It belongs to the `panel` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `allowed_hosts = []` under `[panel]`. Unknown keys are rejected by `deny_unknown_fields`.


### [mcp].enabled

**中文**：类型 `Option<bool>`。是否挂 `/api/mcp`（默认 false）。显式开启必须配置非空 `[panel].token`。 端点内建回环 + Host/Origin 守卫（fail-closed）, 远程使用请走 SSH 隧道。 该字段属于 `mcp` 配置组；未设置时使用框架内置默认值，显式设置后经 `StandaloneConfig::validate()` 做语义校验，非法组合会在启动期（含 `--check`）报错而不是静默忽略。

- 配置示例：```toml
[mcp]
enabled = true
```
- 相关能力：该字段映射到同名 Rust 配置结构与真实旋钮；未编译对应 feature 时启动期直接拒绝。
- 排错口径：用 `xorevia --config config.toml --check` 可只做解析与校验，不绑定端口；字段拼写错误会被 `deny_unknown_fields` 拒绝。

**English**: this setting is declared as `[mcp].enabled` with type `Option<bool>` in the TOML schema. 是否挂 `/api/mcp`（default false）。显式开启必须配置非空 `[panel].token`。 端点内建回环 + Host/Origin 守卫（fail-closed）, 远程使用请走 SSH 隧道。 It belongs to the `mcp` group. When omitted, the built-in default applies; when present, `StandaloneConfig::validate()` checks it and invalid combinations fail at startup (including `--check`) instead of being silently ignored. Example: `enabled = true` under `[mcp]`. Unknown keys are rejected by `deny_unknown_fields`.


