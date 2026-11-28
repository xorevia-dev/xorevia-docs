---
title: feature · mail-tls
description: 门面能力 feature mail-tls 的转发目标与启用方式
section: reference
order: 427
---

# feature `mail-tls`

## 中文

门面 `xorevia` 的 capability feature `mail-tls` 定义为：`[\"mail\", \"xorevia-mail/tls\"]`。

它必须把能力真实转发到对应的组件 crate（例如 `xorevia-static?/compress`、`xorevia-proxy` 等），不存在"开启了却没有宿主实现"的假开关。启用方式：在 `Cargo.toml` 中写 `xorevia = { version = "0.0.1-alpha.1", features = ["mail-tls"] }`，或对预设包追加 `features = ["mail-tls"]`。

验证口径：`cargo check -p xorevia --no-default-features --features mail-tls` 必须零警告通过；若该 feature 影响对外行为，还需有对应的 e2e 断言。关闭时相关 `cfg` 分支被剔除，依赖树一起变小。

## English

The facade capability feature `mail-tls` is declared as `[\"mail\", \"xorevia-mail/tls\"]`. It must forward the capability to a real component crate; fake switches with no host implementation are not allowed. Enable it with `features = ["mail-tls"]` on `xorevia` or a preset package. Verify with `cargo check -p xorevia --no-default-features --features mail-tls` (zero warnings) and add e2e assertions when external behavior changes.
