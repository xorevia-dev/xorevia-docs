---
title: Feature 参考
description: 门面 62 个能力 feature 的全表——转发关系、对应 nginx 模块、预设包归属与裁剪口径。
section: reference
order: 3
---

# Feature 参考

门面 `xorevia` 有 **62 个能力 feature**，外加 `default` 与 `full` 两个聚合。
分层对标 nginx：核心 / 标准模块 / `--with-*` 可选模块 / 动态模块包。

**权威定义在 `src/crates/xorevia/Cargo.toml` 的 `[features]`。** 本页逐条抄自该表。

> **转发纪律**：门面 feature 必须把能力**显式转发进组件 crate**。
> 只写 `dep:xxx` 是不够的——组件自己的 feature 仍然关着，能力编译不进来，
> 而且 Cargo 不认为这是错。历史上静态资源的动态压缩就这样死了半年，**全部测试还是绿的**。

---

## 1. 聚合

### `default`（13 项）

```toml
default = [
  "static-engine", "cache-control", "range", "compress",
  "cors", "trace", "rate-limit", "metrics",
  "reuseport", "ws", "sse", "tls", "http2",
]
```

### `full`

`default` + 下面这些：

```text
circuit-breaker  multipart  access-path  access-dynamic  proxy  grpc
mail-tls  stream  headers  rewrite  realip  limit-conn  error-page
access-log  vhost  basic-auth  charset  split-clients  empty-gif
addition  sub-filter  mirror  auth-request  browser  secure-link
scgi  uwsgi  fastcgi  userid  memcached  ssi  proxy-cache  geoip
dav  referer  location  image-filter  panel  mcp
```

注意 `full` **不含 `http3`**：HTTP/3 默认不编入，同 nginx 的 `--with-http_v3_module`，需要显式开。

---

## 2. 静态资源与表示

| feature | 转发到 | nginx 对应 |
|---------|--------|-----------|
| `static-engine` | `dep:xorevia-static` | `root` / `index` / `autoindex` / `try_files` |
| `cache-control` | `static-engine`, `xorevia-static/cache-control` | `expires` / `add_header Cache-Control` |
| `range` | `static-engine`, `xorevia-static/range` | `max_ranges` / Range 请求 |
| `compress` | `gzip`, `brotli-algo` | `gzip` + `brotli` 聚合 |
| `gzip` | `dep:xorevia-compress`, `xorevia-compress/gzip`, `xorevia-static?/gzip`, `xorevia-gunzip?/gzip` | `gzip` / `gzip_static` |
| `brotli-algo` | `dep:xorevia-compress`, `xorevia-compress/brotli-algo`, `xorevia-static?/brotli-algo`, `xorevia-gunzip?/brotli-algo` | `brotli` / `brotli_static` |
| `gunzip` | `dep:xorevia-gunzip`, `xorevia-gunzip/gzip` | `gunzip` |
| `charset` | `dep:xorevia-charset` | `charset` |
| `image-filter` | `dep:xorevia-image-filter` | `image_filter` |
| `sub-filter` | `dep:xorevia-sub-filter` | `sub_filter` |
| `addition` | `dep:xorevia-addition` | `add_before_body` / `add_after_body` |
| `ssi` | `dep:xorevia-ssi` | `ssi` |

`gzip` / `brotli-algo` 是**做实后重新引入**的：它们真正裁剪编译进来的编解码器集合，
并转发进 `xorevia-compress` / `xorevia-static` / `xorevia-gunzip` 三处。
`?` 是必需的——组件没被依赖时不能凭空把它拉进依赖树。

`image-filter` 是唯一被放行的第三方图像依赖（纯 Rust `image 0.25`，2026-11-07 批准）。

---

## 3. 治理与高可用

| feature | 转发到 | nginx 对应 |
|---------|--------|-----------|
| `rate-limit` | `dep:xorevia-ratelimit` | `limit_req`（**令牌桶，非漏桶**） |
| `limit-conn` | `xorevia-guard/limit-conn` | `limit_conn`（数**在途请求**，非 TCP 连接） |
| `circuit-breaker` | `dep:xorevia-breaker` | 无直接对应（主动健康检查 + 熔断） |
| `cors` | `dep:xorevia-cors` | 无直接对应（通常靠 `add_header`） |
| `trace` | `dep:xorevia-trace` | 请求耗时日志 / 慢请求告警 |
| `metrics` | `xorevia-telemetry/metrics`, `xorevia-trace?/metrics` | `stub_status` + Prometheus |

并发闸门、超时、报体上限在 `xorevia-guard` 里，属基础防护，不需要单独 feature。

---

## 4. 实时与传输安全

| feature | 转发到 | nginx 对应 |
|---------|--------|-----------|
| `ws` | `dep:xorevia-ws` | `proxy_http_version 1.1` + `Upgrade` 隧道 |
| `sse` | `dep:xorevia-sse` | 无直接对应 |
| `tls` | `dep:xorevia-tls`, `xorevia-rt/tls` | `ssl_*` |
| `http2` | `xorevia-rt/h2` | `http2`（**在 default 里**） |
| `http3` | `xorevia-rt/h3` | `http3` / `quic`（**默认关**） |
| `reuseport` | `xorevia-rt/reuseport` | `listen ... reuseport` |
| `multipart` | `dep:xorevia-multipart` | 无直接对应（请求体解析） |

`http2` 编入后运行时仍需 `ServerConfig::http2`；TLS 端点还要 `Alpn::Http11AndH2` 才会宣告 h2。

`http3` 编入后运行时需 `ServerConfig::with_http3` + 一个 TLS 端点，
之后在**同一端口**上服务 UDP 并发出 `Alt-Svc`。
剩余缺口：0-RTT / 连接迁移 / Retry / DATAGRAM。

`reuseport` 在非 Unix 上开启 `listeners > 1` 会**在绑定阶段直接报错**，不会静默按 1 处理。

---

## 5. 访问控制与身份

| feature | 转发到 | nginx 对应 |
|---------|--------|-----------|
| `access` | `dep:xorevia-acl` | `allow` / `deny` |
| `access-path` | `access`, `xorevia-acl/path-rules` | 路径维度规则 |
| `access-dynamic` | `access`, `xorevia-acl/dynamic-list` | 动态名单 |
| `basic-auth` | `dep:xorevia-basic-auth` | `auth_basic`（htpasswd plain / `{SHA}` / `$apr1$` / bcrypt / `$1$` / `$5$` / `$6$`） |
| `auth-request` | `dep:xorevia-auth-request` | `auth_request` |
| `referer` | `dep:xorevia-referer` | `valid_referers` + `$invalid_referer` |
| `secure-link` | `dep:xorevia-secure-link` | `secure_link`（默认 HMAC-SHA256，MD5 为显式 legacy） |
| `realip` | `dep:xorevia-realip` | `set_real_ip_from` / `real_ip_header` |
| `userid` | `dep:xorevia-userid` | `userid` |
| `browser` | `dep:xorevia-browser` | `modern_browser` / `ancient_browser` / `msie` |
| `split-clients` | `dep:xorevia-split-clients` | `split_clients` |
| `geoip` | `dep:xorevia-geoip` | `geoip_country` / `$geoip_*` |

`realip` **只在直连 socket 对端落在配置 CIDR 内时**才改写客户端身份；
不可信对端无法伪造转发头。没有可信代理时，客户端自带的 `X-Forwarded-For` 会被**整条丢弃**。

---

## 6. 反向代理与网关

| feature | 转发到 | nginx 对应 |
|---------|--------|-----------|
| `proxy` | `dep:xorevia-proxy` | `proxy_pass` |
| `proxy-tls-upstream` | `proxy`, `xorevia-proxy/tls-upstream` | `proxy_pass https://` |
| `proxy-cache` | `dep:xorevia-proxy-cache` | `proxy_cache_*` |
| `grpc` | `proxy`, `xorevia-proxy/grpc` | `grpc_pass` |
| `grpc-tls-upstream` | `grpc`, `xorevia-proxy/tls-upstream` | `grpcs://` |
| `scgi` | `dep:xorevia-gateway`, `xorevia-gateway/scgi` | `scgi_pass` |
| `uwsgi` | `dep:xorevia-gateway`, `xorevia-gateway/uwsgi` | `uwsgi_pass` |
| `fastcgi` | `dep:xorevia-gateway`, `xorevia-gateway/fastcgi` | `fastcgi_pass` |
| `memcached` | `dep:xorevia-gateway`, `xorevia-gateway/memcached` | `memcached_pass` |
| `mirror` | `dep:xorevia-mirror` | `mirror` |

四个 CGI 网关共用 `xorevia-gateway`（共享 CGI 环境与响应解析器），各自一个 feature。

对 `https` 上游**始终校验证书链与主机名**：不信任或名字不匹配 → 502；
没配信任根或 `tls-upstream` 关 → **拨号前**就 501。包里**没有"跳过校验"开关**。

---

## 7. 路由与配置语义

| feature | 转发到 | nginx 对应 |
|---------|--------|-----------|
| `location` | `dep:xorevia-location` | `location`（`=` / 最长前缀 / `^~` / 正则） |
| `rewrite` | `dep:xorevia-rewrite` | `rewrite` / `return` / `set` / `break` / `if` |
| `vhost` | `dep:xorevia-vhost` | `server_name` |
| `geo` | `dep:xorevia-geo` | `geo` / `map` |
| `error-page` | `dep:xorevia-errors` | `error_page` |
| `access-log` | `dep:xorevia-accesslog` | `log_format` / `access_log` |
| `headers` | `dep:xorevia-headers` | `add_header` / `add_header always` / `expires` |
| `empty-gif` | `dep:xorevia-empty-gif` | `empty_gif` |
| `dav` | `dep:xorevia-dav` | `dav_methods`（**无 LOCK/UNLOCK**） |

`location` 的匹配顺序逐条照抄 nginx：精确 → 最长前缀 / `^~` 命中即止 → 书写顺序首个正则 → 最长前缀。
`App::locations` 只是**路由兜底**，已注册的业务路由必须先命中。

`add_header` 遵循 nginx 的状态过滤（只 2xx/3xx/204/304），`add_header always` 覆盖所有状态。

`xorevia-vars`（nginx 风格变量）与 `xorevia-regex`（零依赖正则引擎）**始终编译**，不需要 feature。

---

## 8. 邮件与四层代理

| feature | 转发到 | nginx 对应 |
|---------|--------|-----------|
| `mail` | `dep:xorevia-mail`, `xorevia-mail/smtp`, `xorevia-mail/pop3`, `xorevia-mail/imap` | `--with-mail` |
| `mail-tls` | `mail`, `xorevia-mail/tls` | `--with-mail_ssl_module`（STARTTLS） |
| `stream` | `dep:xorevia-stream` | `--with-stream` |
| `stream-tls` | `stream`, `xorevia-stream/tls` | `--with-stream_ssl_module` |

`stream` 含 L4 TCP/UDP 代理、上游负载均衡、`proxy_protocol`、`ssl_preread`。

开启 `proxy_protocol` 后，**没有 PROXY 头的直连必须 400**——
放过去等于允许任意客户端自称任意源 IP。

---

## 9. 运维面与 AI

| feature | 转发到 | 说明 |
|---------|--------|------|
| `panel` | `dep:xorevia-panel` | `/api/panel/**`：系统 / 监控 / 站点 / 文件管理 |
| `mcp` | `dep:xorevia-mcp` | `/api/mcp`：AI MCP 服务端（Streamable HTTP，零 SDK 自建） |

> ⚠️ **两者都只有回环闸门，没有令牌鉴权。** 非回环直连对端一律 403，
> 且判定**忽略 `X-Forwarded-For`**、在**解码后**的路径上判前缀。
> 同机反代的直连对端仍是回环，闸门会放行——**绝不要代理到公网**。
> 内嵌到对外服务时用 `AssemblyConfig { panel_enabled: Some(false), mcp_enabled: Some(false), .. }`。

---

## 10. 预设包怎么选

| 包 | 定位 |
|----|------|
| `xorevia-lite` | 门面的 `default-features` 关掉，本包即"最小内核"；其余能力按需 opt-in |
| `xorevia-standard` | 常用能力集合 |
| `xorevia-full` | 一键全开 |

三者都 `pub use xorevia::*`，业务代码路径不变。
`xorevia-lite` 的 `[features]` 只允许出现**门面真实存在**的同名 feature，并逐项转发。

业务侧（`app-shared` + 两个发行版）的 `[features]` 表必须**逐字一致**，
且每个 feature 都要转发 `xorevia-app-shared/<同名>`——直接写 `xorevia/xxx` 会造出
"这里开了、共享层没开"的假开关。

---

## 11. 已删除的假开关

| 名字 | 为什么是假的 | 现状 |
|------|-------------|------|
| `hot-reload` | 零个 `#[cfg]` 判定点；`ServerConfig` 启动期被 `Arc::new` 冻结 | 已删除 |
| `tls-reload` | 同上 | 已删除 |
| `precompress` | 预压缩是**运行时**开关 `ServeDir::precompressed_mode`，编译期没有判定点 | 已删除 |
| `minimal` | 空别名；真正的裁剪机制是 `default-features = false` | 已删除 |
| `gzip` | 曾是 `compress` 的空别名 | **做实后重新引入** |
| `brotli-algo` | 同上 | **做实后重新引入** |

判定标准：一个 feature 必须**至少有一个 `#[cfg]` 判定点**，
且打开后**客户端能观察到差别**，才允许存在、才允许进 `/api/info` 的自述。

**纯运行时的开关不要配编译期 feature**——那会造出"编译期能裁、实际无关"的假维度。

---

## 相关页面

- [配置项参考](config-keys) —— 每个 feature 对应的具体旋钮
- [构建与部署](build-deploy) —— feature 裁剪构建
- [静态资源托管](../guide/static-files) —— 四个静态 feature 的对外差别
- [从 nginx 迁移](../migration/nginx-to-xorevia) —— 按 nginx 模块选 feature