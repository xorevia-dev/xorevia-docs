---
title: 自动证书（ACME）
description: 自研 ACME 客户端、多家 CA、DNS-01 / HTTP-01 / TLS-ALPN-01 / 自定义头验证
section: guide
order: 10
---

# 自动证书（ACME）

`xorevia-acme` 是自研的 ACME 客户端（feature `acme`），默认不编入最小内核。它由传输层抽象注入 HTTPS 实现，因此不违反"协议层零第三方 HTTP 依赖"的硬约束。

## CA 厂商预设

内置目录入口：`letsencrypt`、`letsencrypt-staging`、`zerossl`、`sslcom`（RSA）、`sslcom-ecdsa`、`google-trust`、`buypass`。ZeroSSL / SSL.com / Google Trust 注册账户需要 EAB。

```rust
use xorevia::acme::{AcmeProvider, provider::AcmeProvider as P};

let p = AcmeProvider::LETS_ENCRYPT_STAGING;
assert_eq!(p.id, "letsencrypt-staging");
assert!(P::by_id("zerossl").is_some());
```

## 四种验证方式

| 方式 | 类型 | 落点 |
|------|------|------|
| 文件验证 | `http-01` | `HttpResponder::put_token()` 提供 `/.well-known/acme-challenge/<token>` 响应 |
| DNS 验证 | `dns-01` | `DnsProvider` 回调添加/删除 `_acme-challenge` TXT |
| TLS-ALPN 验证 | `tls-alpn-01` | `AlpnResponder::put()` 登记验证证书 DER |
| 自定义头验证 | `http-01` + headers | `HttpResponder::put_headers()` 附加厂商要求的响应头 |

`ChallengeMaterial` 把 token、TXT 值、URL 路径统一成一种材料，`AcmeClient::key_authorization()` / `dns_txt_value()` 负责计算 RFC 要求的值。

## DNS 厂商

`MANAGED_PROVIDERS` 登记了 80+ 个主流厂商的稳定标识；`DnsRegistry` 按名字注册 `DnsProvider`。内置的 `manual` 模式只打印需要添加的 TXT 值，不调用任何外部 API。

```rust
use xorevia::acme::dns::{DnsRegistry, is_supported};

let dns = DnsRegistry::new();
assert!(is_supported("cloudflare"));
assert!(dns.get("manual").is_some());
```

厂商 API 适配器通过 `GenericDnsProvider` 注入：提供添加/删除 TXT 的两个异步回调，再注册进注册表。这样每家厂商的 token 与 API 细节都留在宿主配置里，不需要改框架。

## 证书存储与续期

`CertStore` 按 `certs/<domain>/` 保存 `fullchain.pem`、`privkey.pem` 与 `meta.json`（到期时间），写入采用临时文件 + 改名以避免续期过程被读到半份证书；`needs_renewal()` 判断是否在指定窗口内到期。

## 当前边界

- ACME 协议、JWS/ES256 签名、JWK thumbprint、账户/订单/授权/finalize/证书下载流程已实现并有单测；
- HTTPS 传输由 `Transport` 抽象注入，默认没有绑定具体网络栈；
- DNS 厂商清单与适配接口已就位，具体厂商 API 适配器按 `GenericDnsProvider` 注入；
- TLS-ALPN-01 的验证证书 DER 由宿主生成后注册，CSR 由宿主提供 DER。
