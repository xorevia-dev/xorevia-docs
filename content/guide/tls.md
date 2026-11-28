---
title: TLS / SNI / mTLS
description: 证书与私钥、SNI 多站点、双向认证、协议与套件、会话复用、OCSP，以及 ALPN 与明文探测的真实行为。
section: guide
order: 6
---

# TLS / SNI / mTLS

TLS 栈在 `xorevia-tls`（rustls 三件套），监听与握手编排在 `xorevia-rt`。
feature：`tls`；HTTP/2 另需 `http2`，HTTP/3 另需 `http3`。

---

## 1. 最小可用

```toml
[[listen]]
address = "0.0.0.0:8443"
tls = true

[tls]
cert = "certs/fullchain.pem"
key  = "certs/privkey.pem"
```

Rust 侧：

```rust
App::new()
    .listen_tls("0.0.0.0:8443", tls_config)?
    .run()
    .await?;
```

**证书必须能按 DER 解码**——加载时会校验，不是"读进来就算"。
本地开发证书自行生成，**不入库**（`.gitignore` 已覆盖 `certs/` 与夹具的 `*.pem`）。

---

## 2. `[tls]` 全键

| 键 | 说明 |
|----|------|
| `cert` | 证书链路径（PEM） |
| `key` | 私钥路径 |
| `client_ca` | 客户端 CA 列表；**配了就强制要求客户端证书**（mTLS） |
| `protocols` | 允许的协议版本列表 |
| `ciphers` | 套件字符串 |
| `verify_depth` | `ssl_verify_depth`：`0` = 不限；**缺省不限**（nginx 默认 1，这是受控偏差） |
| `session_cache` | 会话缓存形式（接受 nginx 的多种写法） |
| `session_timeout` | 会话有效期 |
| `session_tickets` | 是否启用 session ticket |
| `cert_reload_interval` | 证书重读间隔 |
| `[[tls.sni]]` | 按 SNI 分站点，每项有自己的 `cert` / `key` / `protocols` / `ciphers` / `session_*` |

> `cert_reload_interval` 是**运行时旋钮**。历史上那个零实现的 `tls-reload` **feature** 已被删除；
> 二者不是一回事——前者有真实判定点，后者当年只是个空别名。

---

## 3. SNI 与 mTLS 的叠加

**同时配 `client_ca` 与 `[[tls.sni]]` 时，客户端证书仍然被强制要求。**

这曾经是个真实缺陷：SNI 分支会重建 config，**静默丢掉验证**，
于是"配了 mTLS 但走 SNI 的请求不需要客户端证书"。现在由
`xorevia-tls::mtls_tests` 与 `tls_e2e::mtls_is_enforced_when_sni_is_configured` 双重钉住。

每个 SNI 条目需要**自己的 `listen`**，冲突组合在启动期报错
（`sni_per_vhost_tls_requires_own_listen_and_rejects_conflicts`）。

---

## 4. ALPN：默认只宣告 http/1.1

| 配置 | ALPN 宣告 |
|------|-----------|
| 只有 `tls` | **仅 `http/1.1`**，绝不谈成 h2 |
| `tls` + `http2` + `Alpn::Http11AndH2` | `h2` 与 `http/1.1` |
| `tls` + `http3` + `ServerConfig::with_http3` | 同端口 UDP 服务 QUIC，并发出 `Alt-Svc` |

`http2` **在 `default` 里**，但编入 ≠ 生效：运行时仍需 `ServerConfig::http2`，
TLS 端点还要显式选 `Alpn::Http11AndH2` 才会宣告 h2。

`http3` **不在 `default` 也不在 `full` 里**，要显式开。
剩余缺口：0-RTT / 连接迁移 / Retry / DATAGRAM。

---

## 5. 明文打到 TLS 端口

**不会被应答。** 这是刻意的：给明文请求回一个 HTTP 错误等于告诉探测者
"这里有个 TLS 端口"，而且会让客户端把 TLS 握手字节当 HTTP 解析。

由 `tls_e2e::plaintext_on_tls_port_is_not_answered` 钉住。

---

## 6. 上游 TLS（反代到 https）

与下游 TLS 是**两套配置**。上游侧：

- **始终校验证书链与主机名**；
- 不受信任 / 名字不匹配 → **502**；
- 没配信任根或 `proxy-tls-upstream` 关 → **拨号前就 501**；
- **绝不降级成明文**，包里**没有"跳过校验"开关**。

详见[反向代理](reverse-proxy)。

---

## 7. OCSP

`xorevia-tls/src/ocsp_verify.rs` 提供 OCSP 校验。模块头明确登记了**受控偏差**
（哪些没做、为什么），改动前先读那一节，不要假设它等价于 nginx 的 `ssl_stapling` 全量语义。

---

## 8. 测试怎么跑

TLS 端到端测试用本机 `openssl` **现签** CA + 叶子证书（SAN=localhost），
产物落 `target/tls-e2e/`，不入库。

**没有 openssl 时测试干净跳过而不是失败。**

注意：测试客户端一律**自写裸 `TcpStream`**，不用框架自己的解析器，
也不引第三方 HTTP 客户端库——用被测代码验证被测代码等于没验。

---

## 9. 与 nginx 的差异（诚实清单）

| 项 | nginx | Xorevia |
|----|-------|------|
| `ssl_verify_depth` 缺省 | 1 | **不限**（`0` 同义） |
| ALPN | 按 `http2` 指令宣告 | 需显式 `Alpn::Http11AndH2`，默认只 http/1.1 |
| 明文打 TLS 端口 | 回 400 | **不应答** |
| `ssl_stapling` | 完整 | OCSP 有受控偏差，见源码模块头登记 |
| 热更新证书 | `nginx -s reload` | `cert_reload_interval` 运行时重读；**配置本身仍是启动期冻结** |

---

## 相关页面

- [反向代理](reverse-proxy) —— 上游信任根
- [构建与部署](../reference/build-deploy) —— TLS 上线与反代组合
- [配置项参考](../reference/config-keys)
- [从 nginx 迁移](../migration/nginx-to-xorevia) —— `ssl_*` 指令映射