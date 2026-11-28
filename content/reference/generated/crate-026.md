---
title: 组件 crate · xorevia-basic-auth
description: xorevia-basic-auth 的职责、依赖方向与验证方式
section: reference
order: 626
---

# `xorevia-basic-auth`

## 中文

职责：auth_basic (htpasswd plain / {SHA} / $apr1$ / bcrypt / $1$ / $5$ / $6$, constant-time compare); facade feature `basic-auth`。

依赖方向是单向的：`xorevia` → 预设包 → 组件 crate → `xorevia-core`。组件 crate 之间不得形成环；跨层共享的类型放在 `xorevia-core::context`。本 crate 继承工作区硬约束：`unsafe_code = "forbid"`，协议层不引入 `hyper` / `axum` / `http` / `httparse` / `tower`。

验证方式：`cargo test -p xorevia-basic-auth`（单测）；若该 crate 影响客户端可见行为，还需在门面 e2e 中有断言。涉及 `cfg` 的改动必须跑 feature 矩阵，确保裁剪组合零警告通过。

## English

Role: auth_basic (htpasswd plain / {SHA} / $apr1$ / bcrypt / $1$ / $5$ / $6$, constant-time compare); facade feature `basic-auth`. Dependency direction is one-way: facades → presets → component crates → `xorevia-core`. Every crate inherits `unsafe_code = "forbid"` and the no-third-party-HTTP rule in the protocol layer. Verify with `cargo test -p xorevia-basic-auth` plus facade e2e assertions for client-visible behavior, and run the feature matrix for any `cfg` change.
