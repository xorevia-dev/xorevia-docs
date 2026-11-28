---
title: 配置项参考
description: 每个 ServerConfig 字段、Runtime 参数、ServeDir builder、中间件参数、TlsConfig 与完整 feature 表。
section: reference
order: 1
---

# 08 · 配置项参考

框架**没有配置文件**：所有开关都是代码里的字段/方法。本文是这些开关的唯一权威清单。
装配位置：`src/apps/app-shared/src/lib.rs::build()`；类型定义：`src/crates/xorevia-rt/src/config.rs`、`runtime.rs`、
`src/crates/xorevia-static/src/lib.rs`（`EngineConfig`，私有，只能通过 `ServeDir` builder 改）、
`src/crates/xorevia-tls/src/lib.rs`（`TlsConfig`）、各中间件文件。
判据只有一条：**开关打开后客户端能观察到差别**，否则它不该存在（14 §1 的诚实性纪律）。

## 1. `ServerConfig`（`.configure(|c| ...)`）

| 字段 | 类型 | 默认值 | 作用 | 调优/风险 |
|------|------|--------|------|-----------|
| `worker_threads` | `usize` | `default_worker_threads()`（`available_parallelism`，下限 2） | tokio 工作线程数 | 与 `Runtime::worker_threads` 二选一：实际生效的是 `Runtime` 侧；这里主要用于 `/api/info` 自述 |
| `listeners` | `usize` | `1` | 每个端点绑定的套接字数（accept 并行度） | **仅 Unix + feature `reuseport`** 才可能生效；`listeners > 1` 而 feature 关闭或非 Unix 时**启动期直接报错**（`ErrorKind::Unsupported` + 中文原因），额外套接字绑不上同样报错——绝不"绑一个当 n 个用"。建议 = CPU 核数或 worker 数；`with_listeners` 钳到最小 1 |
| `backlog` | `u32` | `1024` | `listen()` 队列长度 | **每条绑定路径都真实下发**（`socket2::Socket::listen`，Windows/Unix 同一套代码；`std` 无法指定 backlog，所以 `socket2` 是 `xorevia-rt` 的必需依赖而非可选依赖）。高并发握手抖动时调大；内核 `somaxconn` 还会再截一次，那不是本字段没生效。`listen_backlog` 在超出平台 int 范围时饱和取 `i32::MAX`，而不是绕成负数 |
| `read_buf_capacity` | `usize` | `DEFAULT_READ_BUF = 8 * 1024` | 单连接初始读缓冲 | 头部很大（JWT/Cookie 多）可调大减少重读；×连接数 = 内存 |
| `max_head_bytes` | `usize` | `32 * 1024` | 头部总字节上限 | 超出 → **431** |
| `max_headers` | `usize` | `128` | 头部行数上限 | 超出 → **431** |
| `max_line_bytes` | `usize` | `16 * 1024` | 单行字节上限 | 超出 → **431**（Cookie/JWT 大时要调） |
| `max_uri_bytes` | `usize` | `12 * 1024` | 请求目标字节上限 | 超出 → **414** |
| `max_body_bytes` | `usize` | `2 * 1024 * 1024` | 请求体上限 | 超出 → **413** 并关闭连接；上传场景要配合 `BodyLimit`/`multipart` |
| `read_timeout` | `Duration` | `30s` | **单次读预算，只约束"已经开始收的那个请求"**（头部未收齐、报体读取） | 超时 → 408；keep-alive 空闲期**不算在内**（归 `keepalive_idle`），两段窗口由 `conn.rs::read_window` 分派；慢客户端多时不宜太长 |
| `write_timeout` | `Duration` | `30s` | **整次响应写出**预算 | 大文件/长流要放大，否则中途断 |
| `keepalive_idle` | `Duration` | `65s` | 等待**下一个请求首字节**的最长时间；到期静默关闭（不回 408） | 与 `read_timeout` 各管一段、**互不钳制**（历史上取 `min` 把 65s 永久钳成 30s，见 13 §C-22）：调大它不必再抬 `read_timeout`。应大于上游 LB 空闲超时（常见 60s）；首字节一到即换回 `read_timeout` 预算，所以 slowloris 仍被兜住 |
| `max_keepalive_requests` | `usize` | `DEFAULT_MAX_KEEPALIVE_REQUESTS = 1000` | 单连接最多服务多少个请求（与 nginx `keepalive_requests` 对齐） | 达到上限时 `conn.rs::may_keep_alive` 置 false → **最后一条响应带 `Connection: close`** 后干净收尾，客户端重连即可。没有它 = 单个客户端能把一条 tokio 任务和一块读缓冲永久钉死。Builder `with_max_keepalive_requests`（**钳到最小 1**：`0` 的语义是"关掉 keep-alive"，不由该字段承担）；`/api/info` 的 `server.max_keepalive_requests` 会自述它 |
| `max_connections` | `usize` | `100_000` | 并发连接上限 | 超出直接拒绝 + `xorevia_rejected_connections_total`；受 fd 限制 |
| `shutdown_timeout` | `Duration` | `15s` | 排空在途请求的最长等待 | 必须 < 进程管理器的 kill 超时（见 09 §4） |
| `trust_proxy` | `bool` | `false` | 是否信任 `X-Forwarded-For` / `-Proto` | 打开后 `client_ip()` 取 XFF **最右**段（代理追加的真实来源，限流/ACL 键都用它）；**只有站在可信反代后才可开**。需要多级可信代理逐跳还原时用 `xorevia-realip` 的 `set_realip_from` |
| `proxy_protocol` | `bool` | `false` | 连接开头有 PROXY protocol 头（nginx `listen ... proxy_protocol`） | **只对 `proxy_protocol_trusted` 里的直连对端**采信：来自可信网段却缺失/非法 → **400 并关连接**（绝不退回 socket 对端）；不在名单里的对端不读头、按普通连接处理（源 = socket 对端）。解析成功时 `remote_addr`/`PeerInfo.addr` 换成真实对端（**不会**顺带打开 `trust_proxy`——那会让下游丢掉权威值转去读可伪造的 XFF）。开了却没有任何可信段 → **启动期报错**。**只在明文监听生效**（TLS 握手在 accept 路径，见 13 C-44） |
| `proxy_protocol_trusted` | `[String]` | `[]` | 允许发送 PROXY 头的直连对端网段（nginx `set_real_ip_from`） | 判定对象是 **socket 对端**，不是头里自称的地址；`10.0.0.0/8`、`192.0.2.7`、`[2001:db8::]/32` 三种写法。非法网段在配置加载期报错；`proxy_protocol = true` 时留空同样报错（缺省即拒绝） |
| `service_name` | `String` | `"xorevia"` | **服务标识（一处定义）**：`Server` 头名字部分、`/api/info` 的 `service`、业务侧 `X-Powered-By` 都读它 | 用 `set_service` / `with_service` / `App::service_name` 设置：会剔除空白与控制字符，空名回落 `xorevia`，且**只在 `server_header` 已开启时**同步刷新它（关掉就保持不发，不擅自打开）。线程名前缀是独立旋钮 `Runtime::thread_prefix`，在 `main` 里与它对齐。|
| `server_header` | `Option<String>` | `Some("<service_name>/<ver>")` | `Server` 响应头 | `None` 完全不发（减指纹）；一般只改 `service_name`，不直接动这里 |

派生：`ServerConfig::parser_limits() -> http::parser::ParserLimits`（把 4 个上限交给解析器）。
链式方法：`with_workers` / `with_listeners` / `with_max_keepalive_requests` / `with_max_body` / `with_service` / `set_service` / `trusting_proxy`
（只有会踩到"0/空值语义歧义"的字段才钳值：`worker_threads ≥ 2`、`listeners ≥ 1`、`max_keepalive_requests ≥ 1`）。
新增字段时：`Default` 里给值 → 若属解析上限则同步 `parser_limits()` → 在 `/api/info` 的 `server{}` 里暴露 → 更新本表。
⚠️ 字段值必须是**真实生效**的承诺：`/api/info` 只自述客户端能观察到的能力，
`FEATURES_ENABLED` 也按同一口径登记（例如 `reuseport` 只在 Unix 上出现）。

## 2. `Runtime`（`main.rs`）

```rust
Runtime::new()
    .worker_threads(8)        // tokio max_threads
    .event_interval(32)       // 每轮处理的可就绪任务数：大=省 syscall，小=低延迟
    .max_blocking_threads(n)  // 阻塞池（tokio::fs 等）
    .thread_prefix("xorevia")    // 线程名实为 xorevia-1 / xorevia-2 …（前缀会剔除空白与控制字符）
    .thread_stack_size(bytes) // 每线程栈大小
    .run(async { ... })
```

| 参数 | 默认 | 取值约束 | 说明 |
|------|------|---------|------|
| `worker_threads` | `available_parallelism`（下限 2） | `worker_threads()` 钳到 ≥ 1；`from_config` 钳到 ≥ 2 | CPU 密集业务不宜超核数；IO 密集可略大 |
| `event_interval` | `32`（**本包自己的默认**，不是 tokio 默认） | `clamp(1, 1024)` | 调大能显著减少 epoll 唤醒；延迟敏感调小 |
| `max_blocking_threads` | `128` | ≥ 1 | 大量 `tokio::fs`/阻塞调用时关注 |
| `thread_prefix` | `runtime::THREAD_PREFIX = "xorevia"` | 清洗空白/控制字符 | 独立旋钮：`main` 里通常与 `ServerConfig::service_name` 对齐；`build()` 会同时把它交给日志的紧凑线程标签 |
| `thread_stack_size` | `2 MiB` | ≥ 64 KiB | 递归深/栈帧大才需要调 |

其它入口：`Runtime::from_config(&ServerConfig)`（取 `worker_threads`）、`build() -> io::Result<tokio::runtime::Runtime>`、
`workers()`、`thread_prefix_ref()`、`run(f)`；`runtime::on_worker_thread()` 判定当前是否在 worker 线程上。

## 3. `ServeDir`（静态引擎）

| 方法 | 默认 | 说明 |
|------|------|------|
| `.dir(url_prefix, path)` | — | 挂载；**参数顺序：前缀在前** |
| `.download_dir(url_prefix, path)` | — | 同上 + `Content-Disposition: attachment` |
| `.exclude_prefix(p)` | 无 | 该前缀未命中即 404 JSON，不做 SPA 回退（共域必配） |
| `.deny_prefixes(&[..])` | `[".", "node_modules", "target"]` | 拒绝清单（**覆盖式**设置，按文件名片段前缀匹配）：`.` 一条同时挡掉 `.git` 与所有隐藏文件；改成不含 `.` 的清单等于放开隐藏文件，慎重 |
| `.spa_mode(m)` | `Index`（demo 显式设置） | `NotFound` / `Index` / `File("x.html")` |
| `.index_names(&[..])` | `index.html` 等 | 目录索引候选（按序探测） |
| `.memory_cache(bytes)` | `64 MiB`（框架默认） | LRU 总字节；`0` 关闭 |
| `.max_memory_file(bytes)` | `512 KiB` | 单文件进缓存的上限；同时是**动态压缩的报体上限**（`negotiate_dynamic` 用它当上界，避免压一个大文件） |
| `.cache_policy(p)` | 自动（`CachePolicy::auto`） | `Immutable` / `Revalidate` / `MaxAge(d)` / `NoStore`；**只在 feature `cache-control` 打开时才写 `Cache-Control` 头** |
| `.no_auto_cache_control()` | 关 | 置为 `NoStore`，把 `Cache-Control` 交回业务；同样受 `cache-control` 门控 |
| `.override_mime(ext, mime)` | — | MIME 覆盖 |
| `.dir_listing(bool)` | `false` | 目录列表：列**被请求的那个目录**（`Resolved::Listing` 携带实际目录，子目录也能列）；生成页**恒不带** `ETag`/`Last-Modified`/`Accept-Ranges`，条目名与路径都 `html_escape`（文件名是不可信输入） |
| `.dir_exact_size(bool)` | `true` | 目录列表文件大小显示；关闭后使用 K/M/G 单位。排序由查询参数 `C=N/M/S` 与 `O=A/D` 控制，目录组优先 |
| `.dir_format(DirFormat)` | `Html` | 目录列表格式（nginx `autoindex_format`）：`Html`/`Json`/`Xml`/`Jsonp`；JSON/XML 字段 `name`/`type`/`size`/`mtime` 与 nginx 同义；JSONP 回调名只收合法 JS 标识符路径，缺参/非法名 400 |
| `.max_ranges(usize)` | `16` | 单次响应允许的 Range 区间数（nginx `max_ranges`）；超限**忽略 Range 回 200 全量**，`0` = 完全忽略 Range |
| `.precompressed(bool)` / `.precompressed_mode(Precompressed)` / `.precompressed_always(bool)` | `true`（`Precompressed::On`） | 磁盘 `.br`/`.gz` 变体策略（原样发送，**与 `compress` 无关**），对应 nginx `gzip_static off\|on\|always`：`Off` 不探测；`On` 按 `Accept-Encoding` qvalue 选择（`q=0`/通配符/406 语义与动态压缩一致）；`Always` 有变体就发、**完全不看** `Accept-Encoding`（br 优先）。这是**运行时**开关——门面上曾有个同名编译期 feature `precompress`，已删除（见 §5.1） |
| `.compress_threshold(min_bytes, quality)` | `1024`, `6` | 内存命中动态压缩的阈值与 brotli 质量；**需 feature `compress`**（门面转发 `xorevia-static?/compress`），关闭时 `negotiate_dynamic` 恒返回 `None`、原样服务 |
| `.preload_all()` / `.invalidate(path)` / `.cache_stats()` / `mounts()` | — | 运行时操作与自省；`preload_all` 只存原始字节 → identity 缓存键 |

> 动态压缩的缓存键带**编码后缀**（`cache_key(root, path, encoding)`），identity / `gzip` / `br` 三个表示互不共用条目；
> 选定表示与磁盘字节不同时强 ETag 不成立，校验器统一弱化成 `W/`（`write_validators_weak` + `etag_strong_matches`）。
> 完整行为契约见 07，缺口与已修缺陷见 13。

## 4. 中间件参数

| 中间件 | 入口 | builder / 参数 |
|--------|------|---------------|
| `CatchPanic` | `CatchPanic::new::<S>()` | 无参；panic → 500 + 关闭连接 |
| `TraceLog` | `TraceLog::new::<S>()` / `builder()` | `slow_after(Duration)`（超过则 WARN）、`quiet()`（只留错与慢请求）、`into_layer::<S>()` |
| `SecureHeaders` | `new::<S>()` / `strict::<S>(csp)` / `builder()` | `frame(FrameOptions::{Deny,SameOrigin,Disabled})`、`hsts(value)`、`content_security_policy(csp)`、`into_layer::<S>()`；nosniff / Referrer-Policy 由默认策略固定给出；基线用 `insert` **覆盖**业务同名头；HSTS 仅 `is_secure()` 时下发 |
| `Compression` | `new::<S>()` / `gzip_only::<S>()` / `builder()` | `min_size(usize)`（demo 1024）、`quality(u32)`（brotli 0–11，demo 5）、`preferred(&[Algorithm])`（服务端偏好顺序）、`into_layer::<S>()`；可单独调用 `try_compress(accept, &mut resp)` |
| `Cors` | `permissive::<S>()` / `restricted::<S>(&[&str])` / `builder()` | `origin(AllowOrigin::{Any,List,Fn})`、`methods(&[&'static str])`、`headers(&[&str])`、`expose_headers(&[&str])`、`max_age(u32)`、`credentials(bool)`（与 `Any` 互斥）、`into_layer::<S>()` |
| `RateLimit` | `per_ip(burst, refill_per_sec)` / `per_key(burst, refill, key_fn)` / `per_path_prefix(burst, refill, prefix)` / `new(...).nodelay(bool).with_status(status).max_keys(n).layer()` | 桶容量 = `burst`、每秒补 `refill_per_sec`；默认突发立即放行，`nodelay(false)` 改为延迟队列；`max_keys` 限制进程内活跃键；默认 429，可用 `with_status` 改 503 等 |
| `MaxConcurrency` | `new::<S>(permits)` | demo 2048；拿不到许可立即 503（不排队） |
| `TimeoutLayer` | `new::<S>(Duration)` | demo 15s；超时 408/504；`limit()` 回读 |
| `BodyLimit` | `new::<S>(max: u64)` | 业务级 413（比 `max_body_bytes` 更细，可按挂载点区分）；`limit()` 回读 |
| `RedirectHttps` | `new::<S>()` / `builder()` | `host(impl Into<String>)`（默认沿用 `Host`）、`temporary()`（307 而非 301）、`exempt(prefix)`（健忘式免跳转路径）；feature `tls` |
| `CircuitBreaker` | `new::<S>(...)` | `threshold(n)` 连续失败阈值；`Closed/Open/HalfOpen`；feature `circuit-breaker` |
| `Acl` | `new()` / `default_deny()` | `add(Rule::allow()/deny().ip(..).cidr(..).path_prefix(..).header(..).referer_equals(..))`；首匹配 + 默认判决；IP/CIDR 在 `access`，路径/头部规则需 `access-path`，`ban` 等动态名单需 `access-dynamic` |
| `Headers` | `new()` | `add(name, value)?`（默认状态码过滤）、`add_always(name, value)?`（含 4xx/5xx）、`expires(Expiry::{Off,Epoch,Max,Access,Modified})`；变量 `$remote_addr/$request_id/$host/$uri/$status/$arg_*/$http_*/$sent_http_*`；feature `headers` |
| `RealIp` | `new()` | `trust(cidr)?` 可多次、`header(RealIpHeader::{XRealIp,XForwardedFor})`、`recursive(bool)`；只对直连对端在可信 CIDR 内的请求生效；feature `realip` |
| `LimitConn` | `new(limit, ConnKey::{Ip,Header(name),Path})` / `per_ip(limit)` / `per_header(limit, name)` | `with_status(code)` 改拒绝码（默认 503）；头缺失/为空放行；`active_keys()` 自省；feature `limit-conn` |
| `Headers`（命名变量） | `Headers::new().named(Arc<Geo>)` | 先 `named` 再 `add`/`add_always`；`$name` 必须是 `xorevia-geo` 已定义的名字；feature `headers` + `geo` |
| `AccessLog` | `AccessLog::stdout(format)` / `file(format, path)` | `Format::compile(fmt)?` 或 `compile_with(fmt, &geo)`；`.echo(bool)`、`.with_source(Arc<Geo>)`；`written()` / `dropped()` / `is_dead()`；feature `access-log` |
| `BasicAuth` | `BasicAuth::from_file(path)?` / `new(Credentials)` | `.realm(str)`、`.user_count()`、`.layer()`；只支持明文 / `{SHA}`；feature `basic-auth` |
| `ErrorPages`（App 级） | `App::error_pages(pages)` | `ErrorPages::new().on/on_many/on_with_status/fallback/recursive`；目标必须是进程内路径；feature `error-page` |
| `VhostTable`（App 级） | `App::vhosts(table)` | `VhostTable::new().add(Vhost::new(&names, endpoint)?)?`；`HostMatch::{Exact,Wildcard,TldWildcard,Default}`；feature `vhost` |
| `Gunzip` | `Gunzip::new()` | `max_output(usize)`（默认 8 MiB）、`.layer()`；只在客户端不接受 gzip 时解压 `Body::Fixed`；feature `gunzip` |
| `Charset` | `Charset::new("utf-8")?` | `.types(&[...])` 覆盖默认文本类型、`.text_wildcard(bool)`、`.layer()`；只声明不重编码；feature `charset` |
| `SplitClients` | `SplitClients::new(name, key_template)?` | `.part(percent, value)?`、`.build()?`；结果实现 `NamedSource`；feature `split-clients` |
| `Browser` | `Browser::new()` | `.modern(Family, "version")?`、`.ancient(Family, "version")?`、`.modern_value(str)`、`.ancient_value(str)`、`.build()`；结果实现 `NamedSource`；feature `browser` |
| `SecureLink` | `SecureLink::new(expression, message_template, secret)?` | 默认 HMAC-SHA256；`.prefix(path)?`、`.invalid_status(StatusCode)`（默认 403）、`.expired_status(StatusCode)`（默认 410）、`.layer()`；`nginx_md5(...)` 仅作旧配置兼容；feature `secure-link` |
| `Scgi` | `Scgi::new("host:port")?` | `.prefix(path)?`、`.policy(GatewayPolicy)`、`.layer()`；只支持 Fixed 请求体，响应支持 CL/chunked；feature `scgi` |
| `Uwsgi` | `Uwsgi::new("host:port")?` | `.prefix(path)?`、`.policy(GatewayPolicy)`、`.layer()`；同上；feature `uwsgi` |
| `Fastcgi` | `Fastcgi::new("host:port")?` | `.prefix(path)?`、`.policy(GatewayPolicy)`、`.layer()`；记录流与 END_REQUEST 校验；feature `fastcgi` |
| `UserId` | `UserId::new("uid")?` | `.domain()?`、`.path()?`、`.max_age()`、`.secure(bool)`、`.http_only(bool)`、`.same_site()`、`.p3p()?`、`.layer()`；实现 `NamedSource`；feature `userid` |
| `Memcached` | `Memcached::new("host:port", key_template)?` | `.prefix()?`、`.policy()`、`.content_type()`、`.miss_status()`、`.layer()`；`$memcached_key`；feature `memcached` |
| `Addition` | `Addition::new()` | `.before(bytes)`、`.after(bytes)`、`.types(&[...])`；只处理 Fixed 文本；feature `addition` |
| `SubFilter` | `SubFilter::new()` | `.replace(from, to)?`、`.once(bool)`（默认 true）、`.types(&[...])`、`.ignore_case(bool)`；feature `sub-filter` |
| `Mirror` | `Mirror::new(Arc<dyn Endpoint<S>>)` | `.layer()`；固定报体副本异步派发，响应丢弃；feature `mirror` |
| `AuthRequest` | `AuthRequest::new(target, Arc<dyn Endpoint<S>>)` | `.layer()`；2xx 放行、401/403 原样、其它 500；feature `auth-request` |
| `GeoIp`（命名变量） | `GeoIp::new()` | `.country(code, code3, name, continent)?`、`.cidr(cidr, country)?`；结果实现 `NamedSource`，供 `Headers::named` / `AccessLog::with_source` 使用；feature `geoip` |
| `Ssi` | `Ssi::new(root)?` | `.max_depth(n)`、`.max_output(bytes)`、`.types(&[...])`（nginx `ssi_types`，默认 `text/html`）、`.value_length(bytes)`（默认 256）、`.silent_errors(bool)`、`.layer()`；只处理 Fixed 文本响应，支持 `include virtual` / `include file=` / `echo` / `set` / `if`；feature `ssi` |
| `ProxyCache` | `ProxyCache::new(max_bytes)` | `.prefix(path)?`、`.ttl(Duration)`、`.max_entry(bytes)`、`.cache_authorized(bool)`、`.cache_cookies(bool)`、`.layer()`；feature `proxy-cache` |
| `Dav` | `Dav::new(root, prefix)?` | `.max_put(bytes)`（默认 2 MiB）、`.layer()`；支持 `OPTIONS` / `PUT` / `DELETE` / `MKCOL` / `COPY` / `MOVE` / `PROPFIND`（Depth 0/1）；feature `dav` |
| `Referer` | `Referer::new()` | `.none()`、`.blocked()`、`.server_names(&["example.com", "*.example.com", r"~\.google\."])?`、`.status(code)`、`.enforce(bool)`、`.layer()`；写 `$invalid_referer`（实现 `NamedSource`）；feature `referer` |
| `Locations`（App 入口） | `App::locations(table)` | `Locations::new().exact("/x", ep)?.prefix("/s/", ep)?.prefix_no_regex("/static/", ep)?.regex(r"\.php$", false, ep)?`；按 nginx 优先级派发，**路由兜底**（已注册业务路由仍先命中）；feature `location` |

> 表中方法名均已校对到源码（`src/crates/xorevia-middleware/src/lib.rs` 与各组件 crate `xorevia-{trace,compress,cors,ratelimit,guard,secure,breaker}/src/*.rs` 的 `impl` 块）；
> 所有 `builder()` 都以 `into_layer::<S>()` 结束，返回 `Arc<dyn Middleware<S>>` 交给 `App::use_middleware`。

## 5. Feature 全表

### 5.0 拆包后：feature 住在哪个 crate

下表（5.1）仍是**特性总表**，但自 2026-10 起每个特性的实现与可选依赖都落在对应 crate，
门面 `xorevia` 只做**转发**。改 feature 时必须两边一起看：

| 特性 | 实现 crate | 门面上的写法 | 真正的依赖 |
|------|-----------|-------------|-----------|
| `metrics` | `xorevia-telemetry`（并 `xorevia-trace?/metrics`） | `metrics = ["xorevia-telemetry/metrics", "xorevia-trace?/metrics"]` | — |
| `trace` | `xorevia-trace` | `trace = ["dep:xorevia-trace"]` | — |
| `compress` | `xorevia-compress` + **转发进静态引擎** | `compress = ["dep:xorevia-compress", "xorevia-static?/compress"]` | flate2, brotli |
| `cors` | `xorevia-cors` | `cors = ["dep:xorevia-cors"]` | — |
| `rate-limit` | `xorevia-ratelimit` | `rate-limit = ["dep:xorevia-ratelimit"]` | — |
| `circuit-breaker` | `xorevia-breaker` | `circuit-breaker = ["dep:xorevia-breaker"]` | — |
| `reuseport` | `xorevia-rt` | `reuseport = ["xorevia-rt/reuseport"]`（`xorevia-rt` 侧是**空 feature = 行为开关**，不再是依赖开关） | —（`socket2` 已是 `xorevia-rt` **必需依赖**，本特性不往里带任何东西） |
| `tls` | `xorevia-tls` + `xorevia-rt` | `tls = ["dep:xorevia-tls", "xorevia-rt/tls"]` | rustls, tokio-rustls（PEM 自研）。**不再连带 `reuseport`** |
| `ws` | `xorevia-ws` | `ws = ["dep:xorevia-ws"]` | sha1, base64 |
| `sse` | `xorevia-sse` | `sse = ["dep:xorevia-sse"]` | — |
| `static-engine` | `xorevia-static` | `static-engine = ["dep:xorevia-static"]` | — |
| `cache-control` | `xorevia-static` | `cache-control = ["static-engine", "xorevia-static/cache-control"]` | —（**真门控**：`lib.rs` 里有 `#[cfg]` 判定点，关掉就不写 `Cache-Control`） |
| `range` | `xorevia-static` | `range = ["static-engine", "xorevia-static/range"]` | —（**真门控**：关掉时完全不协商 Range，恒全量应答） |
| `multipart` | `xorevia-multipart` | `multipart = ["dep:xorevia-multipart"]` | multer |
| `access` | `xorevia-acl`（`default-features = false`） | `access = ["dep:xorevia-acl"]` | —（只含 IP/CIDR） |
| `access-path` | `xorevia-acl` | `access-path = ["access", "xorevia-acl/path-rules"]` | — |
| `access-dynamic` | `xorevia-acl` | `access-dynamic = ["access", "xorevia-acl/dynamic-list"]` | — |
| `proxy` | `xorevia-proxy` | `proxy = ["dep:xorevia-proxy"]` | —（只支持 http 上游） |
| `proxy-tls-upstream` | `xorevia-proxy` | `proxy-tls-upstream = ["proxy", "xorevia-proxy/tls-upstream"]` | rustls, tokio-rustls（PEM 自研） |
| `headers` | `xorevia-headers` | `headers = ["dep:xorevia-headers"]` | — |
| `realip` | `xorevia-realip` | `realip = ["dep:xorevia-realip"]` | — |
| `limit-conn` | `xorevia-guard` | `limit-conn = ["xorevia-guard/limit-conn"]`（包内空 feature = 行为开关） | — |
| `geo` | `xorevia-geo` | `geo = ["dep:xorevia-geo"]` | —（CIDR 解析复用 `xorevia-acl`，变量求值用 `xorevia-vars`；`map` 支持正则键） |
| `error-page` | `xorevia-errors` | `error-page = ["dep:xorevia-errors"]` | — |
| `access-log` | `xorevia-accesslog` | `access-log = ["dep:xorevia-accesslog"]` | — |
| `vhost` | `xorevia-vhost` | `vhost = ["dep:xorevia-vhost"]` | —（`server_name` 支持 `~` / `~*` 正则，捕获组不注入变量） |
| `basic-auth` | `xorevia-basic-auth` | `basic-auth = ["dep:xorevia-basic-auth"]` | —（`{SHA}` / `$apr1$` / bcrypt / `$1$` / `$5$` / `$6$` 均为自研，零第三方依赖） |
| `gunzip` | `xorevia-gunzip` | `gunzip = ["dep:xorevia-gunzip"]` | flate2, brotli（同时解 gzip/br/deflate） |
| `charset` | `xorevia-charset` | `charset = ["dep:xorevia-charset"]` | — |
| `split-clients` | `xorevia-split-clients` | `split-clients = ["dep:xorevia-split-clients"]` | —（MurmurHash2 自研） |
| `browser` | `xorevia-browser` | `browser = ["dep:xorevia-browser"]` | —（UA 分类自研） |
| `secure-link` | `xorevia-secure-link` | `secure-link = ["dep:xorevia-secure-link"]` | —（HMAC-SHA256 / base64url 自研；MD5 仅 legacy） |
| `scgi` | `xorevia-gateway` | `scgi = ["dep:xorevia-gateway", "xorevia-gateway/scgi"]` | — |
| `uwsgi` | `xorevia-gateway` | `uwsgi = ["dep:xorevia-gateway", "xorevia-gateway/uwsgi"]` | — |
| `fastcgi` | `xorevia-gateway` | `fastcgi = ["dep:xorevia-gateway", "xorevia-gateway/fastcgi"]` | — |
| `userid` | `xorevia-userid` | `userid = ["dep:xorevia-userid"]` | getrandom |
| `memcached` | `xorevia-gateway` | `memcached = ["dep:xorevia-gateway", "xorevia-gateway/memcached"]` | — |
| `empty-gif` | `xorevia-empty-gif` | `empty-gif = ["dep:xorevia-empty-gif"]` | — |
| `addition` | `xorevia-addition` | `addition = ["dep:xorevia-addition"]` | — |
| `sub-filter` | `xorevia-sub-filter` | `sub-filter = ["dep:xorevia-sub-filter"]` | — |
| `mirror` | `xorevia-mirror` | `mirror = ["dep:xorevia-mirror"]` | — |
| `auth-request` | `xorevia-auth-request` | `auth-request = ["dep:xorevia-auth-request"]` | — |
| `geoip` | `xorevia-geoip` | `geoip = ["dep:xorevia-geoip"]` | —（CIDR 国家表自研，变量求值复用 `xorevia-vars`） |
| `ssi` | `xorevia-ssi` | `ssi = ["dep:xorevia-ssi"]` | —（安全子集，仅 Fixed 文本；`set` / `if` / `ssi_types` / `ssi_value_length` / `ssi_silent_errors`） |
| `proxy-cache` | `xorevia-proxy-cache` | `proxy-cache = ["dep:xorevia-proxy-cache"]` | —（进程内 GET 缓存） |
| `dav` | `xorevia-dav` | `dav = ["dep:xorevia-dav"]` | —（受限文件系统 DAV，无 LOCK/UNLOCK） |
| `referer` | `xorevia-referer` | `referer = ["dep:xorevia-referer"]` | —（Referer 名单 + `$invalid_referer`；名字支持 `~` / `~*` 正则） |
| `rewrite` | `xorevia-rewrite` | `rewrite = ["dep:xorevia-rewrite"]` | —（`return` / `set` / `break` / 正则 `rewrite` / `if` 块，正则用常开的 `xorevia-regex`） |
| `location` | `xorevia-location` | `location = ["dep:xorevia-location"]` | —（nginx 匹配算法 + `App::locations`；路由兜底） |
| `panel` | `xorevia-panel` | `panel = ["dep:xorevia-panel"]` | —（运维面板组件包，2026-11-11 自 app-shared 抽出；`xorevia::panel` 再导出，发行版 default 含） |

`xorevia-vars` 不是 feature，而是上面几个消费方的公共基础：`geo` / `headers` / `access-log` /
`error-page` 全部通过 `Template` / `Facts` / `NamedSource` 求值，避免同一个 `$var` 在三处有三种读法。

**已删除的 6 个假开关名字（5 组，`gzip` 与 `brotli-algo` 同因；不要在任何表格、命令、`/api/info` 里复活）**：
`hot-reload`、`tls-reload`（全工作区零个 `#[cfg]` 判定点、`notify` 从未被 import，却在自述里对外宣告；
`notify` 已从 `[workspace.dependencies]` 撤下）、`precompress`（编译期没有判定点，真实开关是运行时的
`ServeDir::precompressed_mode` / `precompressed`）、`gzip` 与 `brotli-algo`（`xorevia-compress` 不声明任何 feature，二者只是 `["compress"]`
的空别名，"只留 gzip 丢掉 brotli"当时根本做不到）、`minimal`（空别名，Cargo feature 只能加不能减，
真正的裁剪机制始终是 `default-features = false`）。
理由与"要做实需要哪三步"见 14 §6.1/§6.3 与 13 §A。

**三个整合包就是三种特性预设**（`xorevia-lite` 再导出 `xorevia`，`xorevia-standard`/`xorevia-full` 再导出 `xorevia-lite`，没有自己的逻辑）：
`xorevia-lite` = 空默认（内核 + 运行时 + 路由 + 处理器 + 中间件链 + guard/secure）；
`xorevia-standard` = 门面 `default` 那 **12 项**；`xorevia-full` = 再叠加 `circuit-breaker` + `multipart` +
`access-path` + `access-dynamic` + `proxy` + `proxy-tls-upstream` + `headers` + `rewrite` + `realip` + `limit-conn` +
`geo` + `error-page` + `access-log` + `vhost` + `basic-auth` + `gunzip` + `charset` + `split-clients` +
`empty-gif` + `addition` + `sub-filter` + `mirror` + `auth-request` + `browser` + `secure-link` +
`scgi` + `uwsgi` + `fastcgi` + `userid` + `memcached` + `ssi` + `proxy-cache` + `geoip` + `dav` + `referer` + `location`，**外加 `proxy-tls-upstream`**
（门面 `full` 不含它，是预设包自己的取舍：Full 用户默认要能连 https 上游）。
整合包只转发**门面上真实存在**的同名 feature（`precompress` / `gzip` / `brotli-algo` / `minimal` /
`tls-reload` / `hot-reload` 一并从三个包里删掉了）。
依赖树差异实测（`cargo tree -p <包>`）：lite 里没有 `rustls`/`flate2`/`brotli`/`multer`/`sha1`/`base64`；
standard 补齐压缩/CORS/限流/trace/ws/sse/tls/静态；full 再加 breaker/multipart/ACL/反代/响应头/realip/limit_conn 与 rustls（tls-upstream）。

⚠️ **拆 crate 不等于取消 feature**：能力开关仍是编译期的，只是"实现在别的 crate 里"。
并且 Cargo 会做 feature 统一 —— 只要图中有任意一条边启用了某 crate 的 feature，
整个构建里它就是开着的。所以"能不能裁掉"要看**有没有人依赖它**，而不是看门面的默认值。

**`xorevia-h2` / `xorevia-h3` 不在本表里**：它们既没有 feature，也没有 `ServerConfig` 字段，还没有门面路径 ——
HTTP/2 随 feature `http2`（默认开）已可打开；HTTP/3 随 feature `http3`（默认关），打开后仍需 `[server] http3 = true` + `[tls]` 证书才会绑 UDP（QUIC 强制 TLS 1.3）。
接线时的挂载点已想好：`h2 = ["dep:xorevia-h2", "xorevia-rt/h2"]`，**先**在 `xorevia-rt` 补上按协商结果分派的能力，
再给 `Alpn` 增加 `H2` 变体（本轮刚删掉"只宣告不服务"的 `Alpn::Http11AndH2`，顺序颠倒就等于把假开关做回去）。

**`xorevia-proxy` / `xorevia-acl` 的包内 feature 由门面显式转发**（默认全部关闭，按需逐档打开）：

| 包 | 包内 feature | 包内默认 | 门面写法 | 打开后多什么 |
|----|-------------|:---:|-------------|-------------|
| `xorevia-proxy` | `tls-upstream` | 关 | `proxy-tls-upstream = ["proxy", "xorevia-proxy/tls-upstream"]` | 能连 `https` 上游：`ProxyPolicy::tls` 字段 + `UpstreamTls::from_root_pem`，带进 rustls 三件套。**不开也能用全部 http 上游能力** |
| `xorevia-acl` | `path-rules` | 开（但根清单 `default-features = false`） | `access-path = ["access", "xorevia-acl/path-rules"]` | 路径/头部规则（按前缀/精确匹配放行或拒绝） |
| `xorevia-acl` | `dynamic-list` | 开（同上） | `access-dynamic = ["access", "xorevia-acl/dynamic-list"]` | 运行时增删 + 过期（`Acl::ban`、`DynamicList`） |

> `xorevia-acl` 在根清单里是 `default-features = false`，所以门面只开 `access` 时确实只有 IP/CIDR —— 三档递进不是假开关。

`xorevia-proxy` 的 `tls-upstream` 与门面的 `tls` 是**两回事**：后者是服务端证书（我方监听 HTTPS），
前者是客户端信任锚（我方连 HTTPS 上游）。只开 `tls` 打不开 `https` 上游，反之亦然。
验证组合：`cargo test -p xorevia-proxy`（74）与 `cargo test -p xorevia-proxy --features tls-upstream`（82）。

### 5.1 框架（`src/crates/xorevia/Cargo.toml`）

门面上现共 **50 个能力 feature**（46 个历史能力 + `rewrite` / `location` / 2026-11-11 新增的 `panel`；本表
47 行，`rewrite` / `location` 未在此单列，依赖结构见 10 §5）+ `full` + `default`
（`default` 取其中 **12 项**，其余显式开启）。
假开关 `precompress` / `gzip` / `brotli-algo` / `tls-reload` / `hot-reload` / `minimal` 已全部删除；
2026-10-24 / 10-26 新增的 `geoip` / `ssi` / `proxy-cache` / `dav` 等能力与 2026-11-11 新增的 `panel` **都不进门面 `default`**，必须显式打开（发行版 default 含 `panel`）。

| feature | 默认 | 带进来的第三方件 | 依赖的 feature |
|---------|:---:|------------------|---------------|
| `static-engine` | ✅ | — | — |
| `cache-control` | ✅ | — | static-engine + `xorevia-static/cache-control` |
| `range` | ✅ | — | static-engine + `xorevia-static/range` |
| `compress` | ✅ | flate2, brotli | `xorevia-static?/compress` |
| `cors` | ✅ | — | — |
| `trace` | ✅ | — | — |
| `rate-limit` | ✅ | — | — |
| `metrics` | ✅ | — | `xorevia-telemetry/metrics` + `xorevia-trace?/metrics` |
| `reuseport` | ✅ | —（socket2 已是 `xorevia-rt` 必需依赖） | — |
| `ws` | ✅ | sha1, base64 | — |
| `sse` | ✅ | — | — |
| `tls` | ✅ | rustls, tokio-rustls | `xorevia-rt/tls`（**不再**牵连 `reuseport`） |
| `circuit-breaker` | ❌ | — | — |
| `multipart` | ❌ | multer | — |
| `access` | ❌ | — | `xorevia-acl`（默认关闭，只含 IP/CIDR） |
| `access-path` | ❌ | — | access + `xorevia-acl/path-rules` |
| `access-dynamic` | ❌ | — | access + `xorevia-acl/dynamic-list` |
| `proxy` | ❌ | — | `xorevia-proxy`（只支持 http 上游） |
| `proxy-tls-upstream` | ❌ | rustls, tokio-rustls | proxy + `xorevia-proxy/tls-upstream` |
| `headers` | ❌ | — | `xorevia-headers` |
| `realip` | ❌ | — | `xorevia-realip` |
| `limit-conn` | ❌ | — | `xorevia-guard/limit-conn` |
| `geo` | ❌ | — | `xorevia-geo`（CIDR 复用 `xorevia-acl`；变量求值复用 `xorevia-vars`） |
| `error-page` | ❌ | — | `xorevia-errors` |
| `access-log` | ❌ | — | `xorevia-accesslog` |
| `vhost` | ❌ | — | `xorevia-vhost` |
| `basic-auth` | ❌ | — | `xorevia-basic-auth`（零第三方依赖） |
| `gunzip` | ❌ | flate2, brotli | `xorevia-gunzip` |
| `charset` | ❌ | — | `xorevia-charset` |
| `split-clients` | ❌ | — | `xorevia-split-clients` |
| `browser` | ❌ | — | `xorevia-browser` |
| `secure-link` | ❌ | — | `xorevia-secure-link` |
| `scgi` | ❌ | — | `xorevia-gateway/scgi` |
| `uwsgi` | ❌ | — | `xorevia-gateway/uwsgi` |
| `fastcgi` | ❌ | — | `xorevia-gateway/fastcgi` |
| `userid` | ❌ | getrandom | `xorevia-userid` |
| `empty-gif` | ❌ | — | `xorevia-empty-gif` |
| `addition` | ❌ | — | `xorevia-addition` |
| `sub-filter` | ❌ | — | `xorevia-sub-filter` |
| `mirror` | ❌ | — | `xorevia-mirror` |
| `auth-request` | ❌ | — | `xorevia-auth-request` |
| `geoip` | ❌ | — | `xorevia-geoip` |
| `ssi` | ❌ | — | `xorevia-ssi` |
| `proxy-cache` | ❌ | — | `xorevia-proxy-cache` |
| `dav` | ❌ | — | `xorevia-dav` |
| `referer` | ❌ | — | `xorevia-referer`（零第三方依赖） |
| `panel` | ❌ | — | `xorevia-panel`（运维面板组件包，2026-11-11；门面 default 不含，发行版 default 含） |
| `full` | — | — | `default` + circuit-breaker + multipart + access-path + access-dynamic + proxy + headers + rewrite + realip + limit-conn + geo + error-page + access-log + vhost + basic-auth + gunzip + charset + split-clients + browser + secure-link + scgi + uwsgi + fastcgi + userid + memcached + ssi + proxy-cache + geoip + dav + empty-gif + addition + sub-filter + mirror + auth-request + referer + location |
| `default` | — | — | static-engine, cache-control, range, compress, cors, trace, rate-limit, metrics, reuseport, ws, sse, tls（12 项） |

**四条依赖纪律**（前两条都有历史故障，见 13 §C-17 / §C-18）：

- `static-engine` **不蕴含** `compress`。静态引擎的动态压缩分支必须能整体裁掉
  （`xorevia-static` 的 `negotiate_dynamic` 与 `dynamic_compress` 都是 `#[cfg(feature = "compress")]` 双实现：
  关压缩时协商恒为 `None`，于是继续走 `Body::File` 分段流式而不把整文件读进内存）。
  `cargo check -p xorevia --no-default-features --features static-engine --tests` 必须常驻矩阵。
- 反过来，**`compress` 必须转发进 `xorevia-static?/compress`**：只开门面 `compress` 而漏掉这条边，
  静态引擎的动态压缩就是死代码（历史上正是这样，"压缩中间件开着、静态侧从来没压过"）。
  `?` 是必需的——静态引擎没被依赖时不能凭空把它拉进树。
- `cache-control` / `range` 是**真门控**（判定点在 `xorevia-static`），不再"只隐含 `static-engine`"：
  裁掉它们会改变线缆上看到的 `Cache-Control` / `Accept-Ranges` / `206`，
  `server_e2e::static_e2e::{etag_conditional_request_is_304, range_request_is_206_with_content_range}` 正是按这两个 feature 门控的。
- `multipart` 只带来 `Multipart` 提取器（解析 + 400/413 语义），上限沿用 `max_body_bytes` 与 `BodyLimit`，
  提取器内部不再设第二套上限；落盘目录是业务 `AppState.upload_dir`（见 06 §9.1）。

### 5.2 业务（`src/apps/app-shared/Cargo.toml`）

`xorevia` 以 `default-features = false` 引入（依赖键叫 `xorevia`、包是 `xorevia-lite`），`src/apps/app-shared` 的 `default` 再逐条打开并转发；
两个发行版的同名 feature 再转发给 `xorevia-app-shared`（绝不直接写 `xorevia/xxx`）：
`static-engine` `cache-control` `range` `compress` `cors` `trace` `rate-limit` `metrics` `reuseport` `ws` `sse` `tls` + `panel`（13 项；2026-11-11 起 default 含 `panel`）。
另有非默认：`circuit-breaker` `multipart` `access` `access-path` `access-dynamic` `proxy` `proxy-tls-upstream` `headers` `realip` `limit-conn` `full`。
两个发行版的同名 feature 必须逐字转发 `xorevia-app-shared/<name>`（不能直接写 `xorevia/<name>`，否则共享层没开、发行版开了，成为假开关）。

因此：
- `cargo build -p xorevia-app-atlas --no-default-features` → 纯内核 demo（装配段被 `cfg` 自动剔除）。
- `cargo build -p xorevia-app-atlas --no-default-features --features static-engine,trace` → 只带这两项。

### 5.3 新增 feature 的同步点（漏一项就会在某组合下编译失败）

1. `src/crates/xorevia/Cargo.toml`：`xxx = ["dep:crate_a"]` + 是否进 `default`
2. `lib.rs`：`#[cfg(feature = "xxx")] pub mod ...;` 或块级门控；`FEATURES_ENABLED` 增项
3. `src/apps/app-shared/Cargo.toml`：`xxx = ["xorevia/xxx"]` + 是否进 `default`
4. `src/apps/app-shared/src/lib.rs`：对应装配段加 `#[cfg(feature = "xxx")] let app = app...;`
5. 验证：`cargo check -p xorevia --no-default-features --features xxx --tests`
   + `cargo check -p xorevia-app-atlas --no-default-features --features xxx --tests`
   + `cargo check -p xorevia --features full --tests`

> ⚠️ 诚实性前置条件（本轮删掉上面 6 个假开关换来的规矩）：一个 feature 必须**至少有一个 `#[cfg]` 判定点**，
> 且打开后客户端能观察到差别，才允许存在并进 `FEATURES_ENABLED`。
> 平台相关的（如 `reuseport`）按 `cfg!(all(unix, feature = "reuseport"))` 登记，非 Unix 不宣告；
> 纯运行时的开关（如 `ServeDir::precompressed`）**不要**给它配编译期 feature。
> 三个整合包（`xorevia-lite` / `xorevia-standard` / `xorevia-full`）与两个发行版（经 `xorevia-app-shared`）的转发清单要同步增删——
> 转发一个门面上不存在的名字会直接解析失败，这正是把它们逐个对齐的用处。

### 5.4 推荐裁剪 / 验证组合（只用现存的 feature）

```powershell
cd xorevia/src
cargo check -p xorevia --no-default-features --tests                                   # 纯内核
cargo check -p xorevia --no-default-features --features static-engine --tests          # 静态不依赖压缩
cargo check -p xorevia --no-default-features --features static-engine,cache-control --tests
cargo check -p xorevia --no-default-features --features static-engine,range --tests
cargo check -p xorevia --no-default-features --features compress --tests               # 只压动态响应
cargo check -p xorevia --no-default-features --features tls --tests                    # 不再顺带 reuseport
cargo check -p xorevia --no-default-features --features reuseport --tests
cargo check -p xorevia --no-default-features --features circuit-breaker --tests
cargo check -p xorevia --no-default-features --features multipart --tests
cargo check -p xorevia --no-default-features --features cors,trace,rate-limit,metrics,ws,sse --tests
cargo check -p xorevia --no-default-features --features access --tests                 # 只含 IP/CIDR
cargo check -p xorevia --no-default-features --features access-path --tests
cargo check -p xorevia --no-default-features --features access-dynamic --tests
cargo check -p xorevia --no-default-features --features proxy --tests                  # http 上游
cargo check -p xorevia --no-default-features --features proxy-tls-upstream --tests     # 带 rustls
cargo check -p xorevia --no-default-features --features headers,realip,limit-conn --tests
cargo check -p xorevia --no-default-features --features gunzip,charset,split-clients --tests
cargo check -p xorevia --no-default-features --features browser --tests
cargo check -p xorevia --no-default-features --features secure-link --tests
cargo check -p xorevia --no-default-features --features scgi,uwsgi --tests
cargo check -p xorevia --no-default-features --features fastcgi --tests
cargo check -p xorevia --no-default-features --features userid --tests
cargo check -p xorevia --no-default-features --features empty-gif,addition,sub-filter,mirror,auth-request --tests
cargo check -p xorevia --features full --tests --benches                               # default + 全部可选模块
cargo check -p xorevia-app-atlas --no-default-features --tests
cargo check -p xorevia-app-atlas --features multipart --tests
cargo check -p xorevia-app-atlas --features access-path,proxy,headers,realip,limit-conn --tests
```

历史上写在矩阵里的 `--features hot-reload,tls-reload,multipart` 这类组合**已失效**（那两个名字不存在，
Cargo 会直接报 `none of the selected packages contains these features`），等价替代是上面那行 `multipart` 单独跑。
完整矩阵（哪些组合必须 0 error 0 warning）见 10 §5。

## 6. 业务态配置（`AppState`）

| 字段 | 默认（demo） | 说明 |
|------|-------------|------|
| `users: Arc<dyn UserStore>` | `InMemoryUserStore::seeded()`（3 条） | 换数据库只改这里 |
| `cache: Arc<Mutex<HashMap<String,String>>>` | 空 | KV 示例 |
| `started_ms` | 进程启动时刻 | `uptime_ms()` |
| `route_table: Arc<RwLock<Vec<RouteInfo>>>` | `build()` 末尾回填 | `/api/routes` 数据源 |

常量：`xorevia_app_shared::LISTEN_ADDR = "127.0.0.1:8080"`、`xorevia_app_shared::web_dir() -> PathBuf`（原 `xorevia_app` 的再导出随 2026-11-11 合并删除，定义一直在共享层）。
日志级别：`set_level(Level::{Debug,Info,Warn,Error})`（demo `main` 用 `Info`，集成测试用 `Error` 静音）。

## 7. `TlsConfig`（feature `tls`，`src/crates/xorevia-tls/src/lib.rs`）

装配方式：`App::tls(TlsConfig)` + `App::listen_tls(addr)`（可与明文端口同进程共存）。

| 方法 | 默认 | 说明 |
|------|------|------|
| `from_files(cert_path, key_path)` / `from_pem(cert_pem, key_pem)` | — | PEM 加载；交给 rustls 的必须是 **DER**（`xorevia_core::util::pem` 解码，按行切文本的历史做法见 13 §C-15）。`from_files` 会登记路径，供 `watch_cert_files` 轮询 |
| `.alpn(Alpn::Http11)` | `Http11` | `Http11` / `H2` / `Http11AndH2`（后两者需 `xorevia-rt` 编译 `h2` feature 且运行时 `ServerConfig::http2 = true`；双协议时列表为 `h2`,`http/1.1` 且 `ignore_client_order = true`）。详见 p4-h2-progress.md |
| `.allow_tls12()` / `.protocols(&[TlsVersion])` | 关（只允许 TLS 1.3） | `ssl_protocols`；只支持 `Tls12`/`Tls13`，TLS1.0/1.1 写进配置即报错 |
| `.ciphers("HIGH:!aNULL:!MD5")` | rustls 默认 6 个 AEAD 套件 | `ssl_ciphers`（TLS1.2）；支持 OpenSSL 名/别名与 `!`/`-` 排除，未知名报错 |
| `.tls13_ciphersuites("TLS_AES_128_GCM_SHA256:...")` | ring 三个 TLS1.3 套件 | `ssl_conf_command Ciphersuites ...` |
| `.ecdh_curves("X25519:P-256:P-384")` | 上述三者的 ring 默认顺序 | `ssl_ecdh_curve` / `ssl_conf_command Groups ...`；`P-521` 不支持 |
| `.conf_command("Ciphersuites"\|"Groups", value)` | — | `ssl_conf_command` 的上述两个子集；其他命令名报错 |
| `.with_client_ca(ca_pem_list)` | 关（`with_no_client_auth`） | `ssl_client_certificate`；CA 列表决定信任锚 |
| `.verify_client(ClientVerify)` | 有 CA 则 `Required`，否则 `Off` | `ssl_verify_client`：`Off`/`Optional`/`OptionalNoCa`/`Required`（`on` 解析为 `Required`）；`optional_no_ca` 接受任何叶子但**仍验握手签名** |
| `.verify_depth(n)` | 不限制（nginx 默认 1，偏差见 14 §4） | `ssl_verify_depth`；`0` = 不限；按"中间证书数 + 1"近似 |
| `.session_cache(SessionCache::…)` | `None` | `ssl_session_cache`：`Off` / `None` / `Builtin{capacity}`（默认 2048）/ `Shared{name,capacity}`（按 1MB≈4000 会话换算） |
| `.session_timeout(Duration)` | 300s | `ssl_session_timeout`；TLS1.3 无状态 ticket 用票据指纹表实施同一 TTL |
| `.session_tickets(bool)` | `true` | `ssl_session_tickets` |
| `.ocsp_stapling(der)` / `.ocsp_stapling_file(path)` / `.ocsp_stapling_for(sni, der)` | 无 | `ssl_stapling`（服务端下发） |
| `.ocsp_verify(bool)` | `false` | `ssl_stapling_verify`：校验响应签名、签名者链（委托 responder 需带 `id-kp-OCSPSigning`）与 `thisUpdate`/`nextUpdate` 新鲜度；`true` 时缺信任锚直接启动报错。**不是空开关** |
| `.ocsp_trusted_certificate(&[pem])` | 无 | `ssl_trusted_certificate`：OCSP 验签的信任锚（可含链，启动期解析为 DER 并校验可作锚） |
| `.ocsp_refresh(OcspRefresh::new(interval, fetcher))` | 无 | 后台刷新 staple；验签开启时先验后落槽，失败保留旧值 |
| `.reject_handshake(bool)` | `false` | `ssl_reject_handshake`：所有客户端握手被 fatal alert 拒绝 |
| `.add_sni(name, cert_pem, key_pem)` | 无 | 多域名同端口；只决定"按 SNI 给哪张服务器证书"。与 `with_client_ca` 可叠加（客户端校验器集中在 `build_config()` 一处判定） |
| `.add_sni_files(name, cert_path, key_path)` | 无 | 同上，并从文件加载 + 登记路径供轮询 |
| `.watch_cert_files(interval)` | 关 | 本仓便利项（非 nginx 行为）：按 mtime+长度轮询登记过的证书路径，变化即热更新 |
| `.sni_count()` | — | 自省（日志用） |
| `.into_acceptor()` | — | 交给 `Server::with_tls`；除证书/私钥外**调用即冻结**。证书热更新用 `TlsAcceptor::reload_certificates{,_from_files}` / `reload_sni_certificate`（失败保留旧证书） |

> 与 `xorevia-proxy` 的 `tls-upstream` 是两回事：这里是**服务端证书**，那里是**连 HTTPS 上游时的信任锚**。
> 只开 `tls` 打不开 `https` 上游，反之亦然（见 §5.0 末表）。


## 8. Standalone TOML config (`src/apps/app-atlas/src/config.rs`, added 2026-10-19)

The **only** place in the repo allowed to read a config file (see 13 §B-9 for the
exception's rationale). CLI: `xorevia [--config <path>] [--check] [--pid <path>] [-s stop|quit|reload|reopen]`（第十四批新增 `--pid` 指定 pid 文件、`-s` 经回环单行控制通道发信号；`-s reload` 全平台经 `ReloadHub`、`-s reopen` 经 core reopen hub 重开 accesslog 文件）; without `--config` it reads
`config.toml` from the working directory if present (missing = all defaults, byte-identical to
the historical behavior). A complete, fully commented template ships at `src/apps/app-atlas/config.example.toml`
(every option commented out — copying it to production as `config.toml` yields all-defaults until you uncomment what you need).

**Honesty guarantees (all pinned by unit tests in `config.rs`):**

- Unknown keys reject startup (serde `deny_unknown_fields`) — a typo never passes silently, nginx-style.
- Durations are nginx-style (`30s` / `500ms` / `2m` / `1h` / bare seconds); unparseable values error at
  parse time with the raw string; negative/fractional/empty are rejected, never guessed.
- Semantic checks: `keepalive_idle` must exceed `read_timeout` (C-22's lesson), `max_keepalive_requests = 0`
  is refused, `compress_quality` range 0–11, `log.level` must be a known level.
- A section whose feature wasn't compiled in (`[tls]` without `tls`, `[static] enabled` without
  `static-engine`, `governance.compress_*` without `compress`, …) **fails at startup** naming the missing
  feature — silently ignoring would recreate the fake-switch problem (B-19)。`[panel]` 同理（2026-11-11 起）：
  `enabled` 保持默认 true 而未编译 `panel` feature 时启动/重载报错，只有显式 `[panel] enabled = false` 才放行裁剪版。
- The shipped example file is itself pinned by a test: it must always parse and equal all-defaults.

**Schema (nginx directive in parentheses):**

| Section / key | Maps to | Default |
|---|---|---|
| `[server] listen` (multi-line `listen`) | `App::listen_str` per entry | `["127.0.0.1:8080"]` |
| `[server] worker_threads` (`worker_processes`) | `Runtime::worker_threads` | CPU count |
| `[server] listeners` | `ServerConfig::listeners` (needs Unix + `reuseport`) | 1 |
| `[server] backlog` (`listen backlog=`) | `ServerConfig::backlog` | 1024 |
| `[server] read_timeout` / `write_timeout` | `ServerConfig` fields | 30s / 30s |
| `[server] keepalive_idle` (`keepalive_timeout`) | `ServerConfig::keepalive_idle` | 65s |
| `[server] max_keepalive_requests` (`keepalive_requests`) | `ServerConfig` field | 1000 |
| `[server] max_head_bytes` / `max_headers` / `max_line_bytes` / `max_uri_bytes` | parser limits (431/414) | 32 KiB / 128 / 16 KiB / 12 KiB |
| `[server] max_body_bytes` (`client_max_body_size`) | `ServerConfig` (413) | 2 MiB |
| `[server] max_connections` (`worker_connections`) | `ServerConfig` (reject on overflow) | 100 000 |
| `[server] shutdown_timeout` | `ServerConfig` (drain window) | 10s |
| `[server] trust_proxy` | `ServerConfig::trust_proxy`（`Request::client_ip` 取 XFF **最右**段的简化口径） | false |
| `[server] proxy_protocol` | `ServerConfig::proxy_protocol`（PROXY protocol v1/v2，明监听） | false |
| `[server] dual_stack` (`listen [::]:80 ipv6only=off`) | `ServerConfig::dual_stack`（TCP 与 QUIC UDP 都显式下发 `IPV6_V6ONLY`） | false |
| `[server] quic_retry` (`quic_retry`) | `ServerConfig::with_quic_retry`（feature `http3`；对新建 QUIC 连接回 Retry，HMAC 令牌 + 完整性标签） | false（`http3 = false` 时配置直接报错） |
| `[server] service_name` | `ServerConfig::set_service` (Server: header, /api/info, thread prefix) | "xorevia" |
| `[server] server_name` (`server_name`) | `ServerConfig::server_name`（`$server_name` 的来源；取首名，不参与路由） | 空 |
| `[server] server_header` (`server_tokens`, coarser) | `ServerConfig::server_header = None` when false | true |
| `[server] charset` / `charset_types` (`charset` / `charset_types`) | `Charset::new(...).types(...)` via `AssemblyConfig` | none |
| `[server] gunzip` (`gunzip on`) | `Gunzip::new()` via `AssemblyConfig` | false |
| `[server] pid`（第十四批）(`pid`) | `xorevia-rt::process::PidFile`（临时文件 + rename 原子写，另写 `<pid>.ctl` 记录控制通道端口） | 无（省略即不写 pid 文件） |
| `[server] worker_processes`（第十四批）(`worker_processes`) | Unix 下 `run_master` 起 N 个 worker；**Windows 返回 `Unsupported`**（无 fork 语义），等价路径单进程多线程 + 控制通道 | 1 |
| `[tls] cert` / `key` (`ssl_certificate`/`ssl_certificate_key`) | `TlsConfig::from_files` | — |
| `[tls] listen` | `App::listen_tls` per entry | — |
| `[tls] allow_tls12` (`ssl_protocols`) | `TlsConfig::allow_tls12` | false (1.3 only) |
| `[tls] client_ca` (`ssl_client_certificate`) | `TlsConfig::with_client_ca` (mTLS) | — |
| `[[tls.sni]] domains/cert/key` (`server_name` + cert pair) | `TlsConfig::add_sni` per name | — |
| `[governance] max_concurrency` | `MaxConcurrency::new` | 2048 |
| `[governance] request_timeout` | `TimeoutLayer::new` | 15s |
| `[governance] rate_limit_burst` / `rate_limit_refill` (`limit_req` rate/burst) | `RateLimit::per_ip` | 120 / 40 |
| `[governance] compress_min_size` (`gzip_min_length`) / `compress_quality` (`gzip_comp_level`) | `Compression::builder` | 1024 / 5 |
| `[governance] trace_slow_after` | `TraceLog::slow_after` | 500ms |
| `[static] enabled` / `root` | `StaticMode::Enabled { root }` | disabled (standalone default) |
| `[static] memory_cache` / `max_memory_file` | `ServeDir::memory_cache` / `max_memory_file` (via `AssemblyConfig`; only forwarded when `enabled = true`) | 32 MiB / 512 KiB |
| `[static] try_files` | `ServeDir::try_files_list`（`[static].enabled` 时生效）；候选在 `--check` 阶段解析，写错即启动失败 | 不启用（仍走 `spa_mode`） |
| `[static] random_index` | `ServeDir::random_index`（`[static].enabled` 时生效） | false |
| `[static] autoindex_format` | `ServeDir::dir_format`（`html`/`xml`/`json`/`jsonp`，只认这四个值，写错即启动失败） | html |
| `[static] max_ranges` | `ServeDir::max_ranges`（单次响应的区间数上限；`0` = 忽略 Range） | 16 |
| `[static] image_filter`（第十四批） | `xorevia-image-filter`：`Op::{Resize,Crop,Rotate,Scale}`（需 feature `image-filter`；装配在压缩层内侧） | 关闭 |
| `[static] image_filter_buffer`（第十四批） | 解码缓冲区上限（超限/解码失败 415） | 1 MiB |
| `[static] image_filter_jpeg_quality`（第十四批） | JPEG 编码质量（只对 JPEG 生效） | 库默认 |
| `[panel] enabled` | `api::router_with(panel)`（挂载或省略 `/api/panel/**`；面板实现在 `src/crates/xorevia-panel`）。**诚实性**：`enabled` 保持默认 true 而编译期没有 `panel` feature → 启动/重载即报错（`check_feature_compatibility`，文案含 'panel' feature 与 `[panel] enabled = false`）；要跑裁剪版必须显式 `enabled = false` | true |
| `[panel] token` | `AssemblyConfig::panel_token` → `PanelGuard::with_token` + `Mcp::with_token`（2026-11-14）：`/api/panel/**` 与 `/api/mcp` 在回环判定之外要求 `Authorization: Bearer <token>`（常量时间比较；缺/错 401）。**第二道闸不是替代品**：非回环对端答对令牌仍 403。空/纯空白值启动期报错；令牌不进日志与 `Debug` | （不设 = 仅回环） |
| `[panel] allowed_hosts` | `AssemblyConfig::panel_allowed_hosts` → `PanelGuard::with_policy`（2026-11-16）：`/api/panel/**` 的 Host 白名单（**DNS rebinding 防护**）。不设 = 只接受 `localhost` / `127.0.0.0/8` / `::1`；通过域名或同机反代访问面板必须显式列出（如 `['panel.example.com']`）。浏览器不能伪造 Host，把任意域名解析到 `127.0.0.1` 的重绑请求仍带着真实域名，这是回环闸之外唯一还能识别的信号。空串/带斜杠/带空白/带 `@` 在启动期报错 | 空（仅本地） |
| `[log] level` | `telemetry::set_level` | info |
| `[log] access_log_format` (`log_format`) | `Format::compile` / `compile_with(geo)` + `AccessLog` | machine preset |
| `[log] access_log_path` (`access_log <path>`) | `AccessLog::file` (stdout when unset) | stdout |
| `[auth_basic] user_file` / `realm` (`auth_basic_user_file` / `auth_basic`) | `BasicAuth::from_file(...).realm(...)` | disabled |
| `[error_page] rules[].status/path/rewrite_status` (`error_page`) | `ErrorPages::on` / `on_with_status` | — |
| `[error_page] fallback` / `recursive` | `ErrorPages::fallback` / `recursive` | none / false |
| `[[geo.tables]] name/key/default/entries` (`geo` / `map`) | `xorevia_geo::Geo::define(Table)` via `AssemblyConfig::geo` | — |
| `[secure_link] algorithm/expression/message/secret/md5/prefix/...` | `SecureLink::new(...)` / `nginx_md5(...)` + `AssemblyConfig::secure_link` | disabled |

### `[tls]` 段（P3 新增键，已接线；非法值启动期报错）

| TOML 键 | 取值 | 默认 | 对应 nginx |
|---|---|---|---|
| `protocols` | `["TLSv1.2","TLSv1.3"]` | 仅 `TLSv1.3`（旧 `allow_tls12 = true` 等价 1.2+1.3） | `ssl_protocols`（优先于 `allow_tls12`；1.0/1.1 报错） |
| `ciphers` | OpenSSL cipher string | rustls 默认 6 个 AEAD | `ssl_ciphers` |
| `tls13_ciphersuites` | 冒号分隔的 TLS1.3 套件名 | ring 三个套件 | `ssl_conf_command Ciphersuites ...` |
| `ecdh_curves` | `X25519:P-256:P-384` | ring 默认顺序 | `ssl_ecdh_curve` / `ssl_conf_command Groups ...` |
| `conf_commands` | `["Groups X25519", "Ciphersuites ..."]` | 空 | `ssl_conf_command`（只认这两个名字） |
| `client_ca` | PEM 路径数组 | 无 | `ssl_client_certificate` |
| `verify_client` | `off`/`on`/`optional`/`optional_no_ca` | 有 `client_ca` 则 `on`，否则 `off` | `ssl_verify_client` |
| `verify_depth` | 整数（0 = 不限） | 不限（nginx 默认 1，偏差见 14 §6.13） | `ssl_verify_depth` |
| `session_cache` | `off`/`none`/`builtin[:n]`/`shared:name:size` | `none`（只发 ticket） | `ssl_session_cache` |
| `session_timeout` | 时长（`5m`） | `5m` | `ssl_session_timeout` |
| `session_tickets` | 布尔 | `true` | `ssl_session_tickets` |
| `stapling` | OCSP 响应 DER 路径 | 无 | `ssl_stapling` |
| `stapling_refresh` | 时长；重读 `stapling` 文件的间隔 | 不刷新 | `ssl_stapling` 的后台刷新（本地文件源，不联网） |
| `stapling_verify` | 布尔 | `false` | `ssl_stapling_verify`（验签 + 链 + 新鲜度；需 `trusted_certificate`） |
| `trusted_certificate` | PEM 路径（可含链） | 无 | `ssl_trusted_certificate`（OCSP 验签信任锚） |
| `reject_handshake` | 布尔 | `false` | `ssl_reject_handshake`（整监听拒绝） |
| `reject_sni` | 名字列表（精确名或 `*.example.com`） | 空 | `ssl_reject_handshake` 的**按 SNI** 版本：命中名单的握手失败，其它名字照常 |
| `[[tls.sni]]` | `domains` + `cert` + `key` | 无 | `server_name` + `ssl_certificate(_key)`；`domains` 支持一级通配 `*.example.com` |
| `[[tls.sni]] listen`（第十四批） | 该 vhost 的独立监听地址（`IP:端口`）；出现下列任一策略键时**必填** | 无 | `listen`（每 vhost 独立端点，接 `Server::with_tls_for` / `App::tls_for`） |
| `[[tls.sni]] protocols`（第十四批） | `["TLSv1.2","TLSv1.3"]` | 继承节级 | `ssl_protocols` |
| `[[tls.sni]] ciphers`（第十四批） | OpenSSL cipher string | 继承节级 | `ssl_ciphers` |
| `[[tls.sni]] tls13_ciphersuites`（第十四批） | 冒号分隔的 TLS1.3 套件名 | 继承节级 | `ssl_conf_command Ciphersuites ...` |
| `[[tls.sni]] session_cache`（第十四批） | `off`/`none`/`builtin[:n]`/`shared:name:size` | 继承节级 | `ssl_session_cache` |
| `[[tls.sni]] session_timeout`（第十四批） | 时长（`5m`） | 继承节级 | `ssl_session_timeout` |
| `cert_reload_interval` | 时长；证书文件轮询间隔 | 不轮询 | 本仓便利项（近似 `nginx -s reload` 的证书部分） |

> `stapling_refresh` 要求同时配置 `stapling`；缺一启动报错。`protocols` 里出现未知版本、
> `verify_client` 拼错、`session_cache` 语法非法都会在启动期带原始串报错（不静默回退默认值）。
> `ssl_early_data` 没有对应键，写了会因 `deny_unknown_fields` 直接报错。
> `stapling_verify` 打开时必须配 `trusted_certificate`，否则 `into_acceptor()` 报错。
> SNI 选择顺序与 nginx `server_name` 一致：**精确名 → 一级通配（最长后缀优先）→ 默认证书**。
> 协议版本 / 套件 / 会话缓存仍是**监听级**（rustls 不支持按 SNI 改这些），见 14 §6.13 的缺口表。

Mapping internals: `StandaloneConfig::apply_server` patches `ServerConfig` **incrementally** on top of the
shared assembly's values (never `*c = …` wholesale — that would silently reset fields the shared layer
already set, such as `service_name`). `assembly_config()` now returns `Result<AssemblyConfig, String>`:
it projects `[governance]` / `[panel]` / `[error_page]` / `[geo]` / `[secure_link]` into `xorevia_app_shared::AssemblyConfig`
for `build_with`（`AssemblyConfig::panel_enabled` 仅在 feature `panel` 编译时生效；`mcp_enabled` 同理，feature `mcp`）；[mcp] TOML 节同口径（缺省 true，未编译 feature 且未显式 false → 启动期报错）; invalid CIDRs, out-of-range status codes and unknown variable names surface at startup
(`--check` included), never silently skipped.

> ⚠️ **仍有几个 nginx 对齐模块没有 TOML 入口**：`access`（ACL）、`headers`（add_header/expires）、
> `realip`、`limit-conn`、`vhost`（每个站点是一张独立 `Router`，TOML 描述不了路由）目前只能在代码里
> 通过 `App::use_middleware_at` / `App::vhosts` 装配。不要凭想象往 `config.toml` 里写
> `[access]` 之类的段——`deny_unknown_fields` 会在启动时直接报错。要做进程级配置，
> 需要先扩 `config.rs` 的 schema 并为每个键补语义测试（见 [17-Nginx迁移指南](/migration/nginx-to-xorevia) §5）。
> `[proxy]` / `[http]` 已不再是禁区：见下方「`[proxy]` 段」。

### `[proxy]` / `[http]` 段（HTTP 反向代理与 gRPC 反代，2026-11-09；需要 `proxy` / `grpc` feature）

`[proxy]`（别名 `[http]`）是 nginx `http { upstream …; }` + `location { proxy_pass …; }` 的
TOML 形态。每个字段都落到 `xorevia-proxy` 的真实旋钮（`ProxyPolicy` / `GrpcPolicy`）：

```toml
[proxy]
connect_timeout = "800ms"          # 节级默认（route 可覆盖）
read_timeout = "10s"
write_timeout = "10s"
buffering = true                   # false → 流式转发
max_response_bytes = 8388608
http_version = "1.1"               # 1.0 / 1.1
proxy_set_header = { Host = "$host", X-Edge = "xorevia" }
proxy_buffer_size = "8k"           # 上游响应头缓冲上限（ProxyPolicy.head_limits）
proxy_buffers = "8 4k"             # 缓冲块数与块大小（nginx 语义）
proxy_busy_buffers_size = "16k"    # 流式转发时的单块上限（ProxyPolicy.max_chunk_bytes）
proxy_next_upstream = ["error", "timeout"]   # 累加；默认 error timeout
proxy_next_upstream_tries = 2      # 总尝试次数（含第一次，受台数钳制）
proxy_next_upstream_timeout = "5s" # 重试总时长预算
proxy_redirect = "default"         # off | default | "from to"

[proxy.cache]                      # 磁盘缓存（需要 proxy-cache feature）
path = "/var/cache/xorevia"           # 必填
levels = "1:2"                     # 目录分级
inactive = "10m"                   # 未访问清理阈值
max_size = "1g"                    # 磁盘上限
# min_free = "64m"; use_temp_path = false
# 节级缓存默认（route 可整组覆盖）：cache_enabled / cache_key / cache_valid /
# cache_bypass / no_cache / cache_methods / cache_min_uses / cache_lock / cache_revalidate

[[proxy.upstream]]
name = "backend"                   # 必填、唯一
algorithm = "least_conn"           # round_robin | least_conn | ip_hash | hash
hash_key = "$http_x_key"           # 仅 hash 需要（$remote_addr/$uri/$http_<name>）
max_conns = 32                     # 组级（受控偏差：nginx 为逐台）
max_fails = 3
fail_timeout = "30s"
keepalive = 32                     # 连接池空闲连接数（0 拒绝）
keepalive_timeout = "60s"          # 空闲连接保活时长
keepalive_requests = 1000          # 每个上游连接最多服务多少请求后关闭（0 拒绝）
zone = "backend 64k"               # 只校验语法（单进程无共享内存）
resolver = "127.0.0.1:53 8.8.8.8:53"  # 域名 server 的运行期解析（自研最小 UDP DNS 客户端）
resolver_timeout = "5s"            # 单次解析超时

[[proxy.upstream.server]]
address = "127.0.0.1:9000"         # 裸 host:port，不带 scheme
weight = 2
backup = false
down = false
max_conns = 16                     # 逐台覆盖（省略 = 继承组级）
max_fails = 3
fail_timeout = "10s"

[[proxy.route]]
location = "/v2/"                  # 前缀；不允许落在 /api 下
match = "prefix"                   # prefix | exact | prefix_no_regex | regex | regex_ci | named
proxy_pass = "http://backend"      # 或 http://host:port / https://host:port
proxy_set_header = { "X-Real-IP" = "$remote_addr" }
read_timeout = "5s"
# 缓存默认项与节级同名；cache = true 时启用，cache_key / cache_valid / cache_bypass /
# no_cache / cache_methods / cache_min_uses / cache_lock / cache_revalidate 可覆盖
# cache_purge = "$cookie_purge"   # PURGE 触发条件；非空即执行精确键删除

[proxy.route.tls]                  # 仅 https 上游必填
trust_root = "certs/upstream-ca.pem"

[[proxy.route]]
location = "/pkg.Svc/"
grpc_pass = "grpc://127.0.0.1:50051"   # grpc:// 或 grpcs://
```

| TOML 键 | 取值 | 默认 | 对应 nginx |
|---|---|---|---|
| `connect_timeout` / `read_timeout` / `write_timeout` | nginx 时长 | 旋钮默认 | `proxy_connect_timeout` / `proxy_read_timeout` / `proxy_send_timeout` |
| `buffering` | bool | `true` | `proxy_buffering` |
| `max_response_bytes` | 字节 | 旋钮默认 | 无直接对应（保护内存） |
| `http_version` | `1.0` / `1.1` | 旋钮默认 | `proxy_http_version` |
| `proxy_set_header`（表） | `{ 头名 = "值" }`；`Host` 只接受 `$host` / `$http_host` / `$proxy_host` | 空 | `proxy_set_header` |
| `proxy_buffer_size` | 字节 | `32k`（解析器默认） | `proxy_buffer_size`（上游响应头上限） |
| `proxy_buffers` | `"块数 块大小"` | `64k` 单块（旋钮默认） | `proxy_buffers`（块大小即下行单块上限） |
| `proxy_busy_buffers_size` | 字节 | 同下行单块上限 | `proxy_busy_buffers_size` |
| `proxy_next_upstream` | 字符串数组（累加） | `error timeout` | `proxy_next_upstream` |
| `proxy_next_upstream_tries` | 整数（含第一次，受台数钳制） | `0` = 每台一次 | `proxy_next_upstream_tries` |
| `proxy_next_upstream_timeout` | 时长 | 不限 | `proxy_next_upstream_timeout` |
| `proxy_redirect` | `off` / `default` / `"from to"` | `off` | `proxy_redirect` |
| `[proxy.cache]` | `path`（必填）+ `levels`/`inactive`/`max_size`/`min_free`/`keys_zone`/`use_temp_path` | 关闭 | `proxy_cache_path` |
| `cache_enabled` / `cache_key` / `cache_valid` / `cache_bypass` / `no_cache` / `cache_methods` / `cache_min_uses` / `cache_lock` / `cache_revalidate` / `cache_purge` | 节级默认，route 整组覆盖 | 关闭 | `proxy_cache` / `proxy_cache_key` / `proxy_cache_valid` / `proxy_cache_bypass` / `proxy_no_cache` / `proxy_cache_methods` / `proxy_cache_min_uses` / `proxy_cache_lock` / `proxy_cache_revalidate` / `proxy_cache_purge` |
| `[[proxy.upstream]]` | `name` + `algorithm` + `hash_key` + 组级 `max_conns/max_fails/fail_timeout` + `keepalive/keepalive_timeout/keepalive_requests/zone/resolver/resolver_timeout` + `[[proxy.upstream.server]]` | — | `upstream { server …; keepalive …; keepalive_requests …; zone …; resolver …; resolver_timeout …; least_conn/ip_hash/hash; }` |
| `[[proxy.upstream.server]]` | `address` + `weight`/`backup`/`down` + 逐台 `max_conns/max_fails/fail_timeout` | 继承组级 | `server … max_conns= max_fails= fail_timeout=` |
| `[[proxy.route]]` | `location` + `match` + `proxy_pass` / `grpc_pass` 二选一 + 覆盖项 | `location = "/"`，`match = "prefix"` | `location … { proxy_pass …; }` |
| `[[proxy.route]] slice`（第十四批） | 切片大小（如 `1m`） | 关闭 | `slice`；切片级缓存（`xorevia-proxy-cache` + `xorevia-middleware`），逐片键、最多 16 片、全命中 206 + `Content-Range` |
| `[[proxy.route]] slice_start_arg`（第十四批） | 查询参数名（如 `start`） | 关闭 | `slice_start_arg`；用 `?start=` 表达起始偏移 |
| `[proxy.route.tls]` | `trust_root`（PEM 路径；https/grpcs 必填） | — | `proxy_ssl_trusted_certificate` |

**启动期报错（不允许静默）**：`proxy_ssl_verify off`、
`proxy_ssl_server_name off`、`proxy_ssl_protocols/ciphers/session_reuse/certificate*`、
`max_fails=0`、`slow_start=…`、`proxy_cache_path` 写在 location 内、
`proxy_cache_path` 的 `manager_*`/`loader_*`/`purger`、
`sticky`/`state`/`queue`/`random`/`least_time`、gRPC 分组的 `ip_hash`/`hash`、
`proxy_temp_path`/`proxy_max_temp_file_size`/`proxy_temp_file_write_size`（本实现不落临时文件）、
`proxy_intercept_errors` 等独立版没有旋钮的指令，以及 location 内的嵌套正则
（扁平表无法表达树内顺序 → 报错并提示顶层锚定写法）。
这些都会在启动期带文件与行号报错，`--check` 同样覆盖。

### `[mail]` 段（P8 邮件代理，2026-11-08；需要 `mail` / `mail-tls` feature）

`[mail]` 是 nginx `mail {}` 的 TOML 形态。每个 `[[mail.listeners]]` 等价于 nginx 的一个
`server { listen …; protocol …; }` 块（同一 `[mail]` 可挂多个协议/端口）。**上游地址不来自配置**：
与 nginx 一样由 `auth_http` 响应的 `Auth-Server` / `Auth-Port` 决定（nginx mail 没有 `proxy_pass`）。
`[mail]` 缺失 = 不起邮件代理；`--features mail-tls` 才会编译 STARTTLS 栈。

| TOML 键 | 取值 | 默认 | 对应 nginx |
|---|---|---|---|
| `auth_http` | `http://host[:port]/path`（**必填**；`https://` 启动期报错） | — | `auth_http` |
| `auth_http_headers`（表） | `{ 头名 = "值" }`，多对 | 空 | `auth_http_header` |
| `auth_http_timeout` | 时长 | `60s` | `auth_http_timeout` |
| `timeout` | 时长（会话**空闲**超时，非总时长） | `60s` | `timeout` |
| `connect_timeout` | 时长（上游建连；本仓拓宽项） | `10s` | 无（nginx 复用 `timeout`） |
| `server_name` | 非空字符串 | `localhost` | `server_name` |
| `proxy_pass_error_message` | 布尔 | `false` | `proxy_pass_error_message` |
| `xclient` | 布尔（仅 SMTP 生效） | `false` | `xclient` |
| `smtp_auth` | 布尔（false 时 EHLO 不宣告 AUTH） | `true` | `smtp_auth`（简化：无机制白名单） |
| `max_errors` | 会话内协议错误上限 | `1` | `max_errors` |
| `max_line_bytes` | 单行字节上限 | `8192` | 无（本仓解析器保护） |
| `max_connections` / `max_connections_per_ip` | 在途会话上限（省略 = 不限） | 不限 | 无（`limit_conn` 属 stream，语义不同） |
| `access_log` | 布尔 | `true`（对齐 nginx 默认开） | `access_log off` |
| `access_log_format` | `$mail_*` 变量模板，未知变量启动期报错 | nginx mail 预设 | `log_format` |
| `access_log_path` | 文件路径（省略 = stdout） | stdout | `access_log <path>` |
| `[[mail.listeners]] listen` | `IP:端口` 或裸端口（`110` = `0.0.0.0:110`） | — | `listen` |
| `[[mail.listeners]] protocol` | `pop3` / `imap` / `smtp`（必填） | — | `protocol` |
| `[[mail.listeners]] starttls` | `off` / `on` / `only` | `off` | `starttls` |
| `[[mail.listeners]] cert` / `key` | PEM 路径（`starttls` 非 off 时**必须成对**出现） | — | `ssl_certificate` / `ssl_certificate_key` |

**启动期报错（`--check` 也覆盖）**：缺 `auth_http`、`https://` 回调、未知 `protocol`/`starttls`、
非法监听地址、重复监听地址、`starttls` 与 `cert`/`key` 不配对、时长为 0、连接上限为 0、
`access_log = false` 却同时给了格式/路径、`access_log_format` 里有未知 `$变量`、
证书/私钥读取或解析失败、以及 feature 不匹配（`[mail]` 但未编 `mail`；`starttls` 但未编 `mail-tls`）。

> 邮件监听器与 HTTP 监听器一样**不参与 SIGHUP 热重载**：改 `[mail]` 需要重启进程；
> SIGHUP 只重载 HTTP 侧的应用层配置，不会静默替换在途邮件会话的上游语义。
> 本阶段未给 `nginx_conf.rs` 加 mail 翻译（该文件由主干维护），迁移需求见
> 18-Nginx功能对齐实施计划 §5 的 P8 记录。

### `[stream]` 段（P7 四层代理，2026-11-08；需要 `stream` / `stream-tls` feature）

`[stream]` 是 nginx `stream {}` 的 TOML 形态，字段一一映射到 `xorevia-stream` 的构建器。
`[stream]` 缺失 = 不起四层代理；`--features stream-tls` 才会编译 TLS 终结栈。
每个 `[[stream.server]]` 对应一个 `listen` 块；`[[stream.upstream]]` 对应一个命名上游分组。

| TOML 键 | 取值 | 默认 | 对应 nginx |
|---|---|---|---|
| `[[stream.upstream]] name` | 非空分组名（`proxy_pass NAME` 引用） | — | `upstream NAME` |
| `algorithm` | `round_robin` / `least_conn` / `ip_hash` / `hash` | `round_robin` | `least_conn` / `ip_hash` / `hash` |
| `hash_key` | `$remote_addr` / `$ssl_preread_server_name` / 字面常量（`hash` 时必填） | — | `hash $var` |
| `max_fails` / `fail_timeout` | 整数 / 时长 | 1 / 10s | `max_fails` / `fail_timeout`（被动健康检查） |
| `[[stream.upstream.server]] address` | `host:port` | — | `server HOST:PORT` |
| `weight` / `backup` / `down` / `max_conns` | 1..=1000 / 布尔 / 布尔 / 整数（0 = 不限） | 1 / false / false / 0 | 同名指令 |
| `server.max_fails` / `server.fail_timeout` | 覆盖分组级 | 继承 | 同名指令 |
| `[[stream.server]] listen` | `ip:port`（**必填**；支持 `:0`） | — | `listen` |
| `udp` | 布尔 | false | `listen ... udp` |
| `proxy_pass` / `upstream` | 地址 / 分组名（**二选一，必填其一**） | — | `proxy_pass` |
| `proxy_timeout` / `proxy_connect_timeout` | 时长 | 600s / 60s | 同名指令 |
| `proxy_buffer_size` | 字节整数（下限 1 KiB） | 16384 | `proxy_buffer_size` |
| `proxy_protocol` | 布尔（入站读 PROXY 头） | false | `listen ... proxy_protocol` |
| `proxy_protocol_out` | `off` / `v1` / `v2`（出站发 PROXY 头） | `off` | `proxy_protocol on`（nginx 只发 v2） |
| `ssl_preread` / `ssl_handshake_timeout` | 布尔 / 时长 | false / 60s | 同名指令 |
| `preread_buffer_size` / `preread_timeout` | 字节整数 / 时长 | 16384 / 30s | 同名指令 |
| `access` | `["allow <cidr\\|all>", "deny <cidr\\|all>"]`，**顺序生效** | 空 | `allow` / `deny` |
| `limit_conn` | 每 IP 在途连接上限（>= 1） | 不启用 | `limit_conn addr N`（简化：无 zone 名） |
| `limit_req.rate` / `limit_req.burst` | 每秒许可（> 0）/ 突发额度 | — / 0 | `limit_req zone=NAME burst=N`（rate 写在 zone 里） |
| `access_log.path` / `access_log.format` | 路径（省略 = stdout）/ `$var` 模板 | stdout / combined | `access_log` / `log_format` |
| `timezone_offset` | 秒数或 `"+08:00"` | 0（UTC） | `$time_local` 时区（本仓便利项） |
| `sni_default` | 分组名（SNI 未命中时） | 回落到 `proxy_pass`/`upstream` | `map` 的 `default` |
| `[[stream.server.sni_route]] server_name` / `upstream` | 精确名或一级通配 / 分组名 | — | `map $ssl_preread_server_name $backend` |
| `[stream.server.tls] cert` / `key` | PEM 路径（需 `stream-tls`） | — | `ssl_certificate` / `ssl_certificate_key` |
| `[stream.server.tls] allow_tls12` / `alpn` | 布尔 / 字符串数组 | true / 空 | `ssl_protocols` / `ssl_alpn` |
| `[[stream.server.tls.sni]] domains/cert/key` | 域名数组 + 证书对 | — | `server_name` + 证书对（支持一级通配） |

**启动期报错（`--check` 也覆盖）**：空 `[stream]`、`listen` 非法/重复、`proxy_pass` 与 `upstream`
同时出现或都缺失、引用不存在的分组、非法 `algorithm`/`hash_key`、`weight` 越界、`limit_conn = 0`、
`limit_req.rate <= 0`、`access` 规则格式错误、日志格式含未知变量、`timezone_offset` 非法、
`proxy_protocol_out` 拼错、SNI 路由未开 `ssl_preread`、UDP + `ssl_preread`/`proxy_protocol`/TLS、
TLS 证书读取失败、以及 feature 不匹配（`[stream]` 未编 `stream`；`[stream.server.tls]` 未编 `stream-tls`）。

**与 nginx 的边界**（对齐 14-Nginx功能对齐 的 P7 缺口）：
限连/限速是**进程内计数**，不跨 worker/进程共享 `zone`；`limit_req` 超出即拒绝（等价 `nodelay`），
不排队延迟；无主动健康检查、无 upstream `zone` 共享内存、无 `slow_start`；UDP 不做 PROXY protocol /
TLS / `ssl_preread`；`proxy_buffer_size` 用字节整数（`16k` 写 `16384`）。

> stream 监听器与 HTTP/mail 监听器一样**不参与 SIGHUP 热重载**：改 `[stream]` 需要重启进程。
> `reload` 会显式比较 `[stream]` 节，发现差异时打日志并继续使用旧配置，绝不静默半切换。
> 主干的 `nginx_conf.rs` 已接入 `stream {}` 翻译（5 个翻译测试通过），stream 线未修改该文件；
> 翻译契约、未覆盖指令与单侧验证命令见 p7-stream-progress。

### 第十四批（2026-11-10）新增配置键 / CLI / nginx.conf 指令与启动期报错口径

| 配置面 | 新增键 | 对应 nginx 指令 | 说明 |
|---|---|---|---|
| `[server]` | `pid` | `pid` | pid 文件路径（`PidFile` 原子写，运行期另写 `<pid>.ctl` 记录控制通道端口）；省略即不写 pid 文件 |
| `[server]` | `worker_processes` | `worker_processes` | Unix 下 `run_master` 起 N 个 worker（默认 1）；**Windows 返回 `Unsupported`**（无 fork 语义），等价路径单进程多线程 + 控制通道 |
| `[[tls.sni]]` | `listen` / `protocols` / `ciphers` / `tls13_ciphersuites` / `session_cache` / `session_timeout` | `listen` / `ssl_protocols` / `ssl_ciphers` / `ssl_conf_command Ciphersuites ...` / `ssl_session_cache` / `ssl_session_timeout` | per-vhost 独立端点；出现任一策略键时 `listen` 必填（详见上方 `[tls]` 段表） |
| `[static]` | `image_filter` / `image_filter_buffer` / `image_filter_jpeg_quality` | 同名指令 | `Op::{Resize,Crop,Rotate,Scale}`；`image_filter_buffer` 默认 1 MiB；`image_filter_jpeg_quality` 只对 JPEG 生效；需 feature `image-filter` |
| `[[proxy.route]]` | `slice` / `slice_start_arg` | 同名指令 | 切片级缓存；`slice_start_arg` 用 `?start=` 表达起始偏移 |
| CLI | `--pid <path>` / `-s stop / quit / reload / reopen` | `nginx -s` / `kill -s` | `-s` 走回环单行控制通道；`reload` 全平台（经 `ReloadHub`）、`reopen` 经 core reopen hub 重开 accesslog 文件 |

> nginx.conf 同名指令映射：`pid`、`worker_processes`、`image_filter` / `image_filter_buffer` / `image_filter_jpeg_quality`、`slice` / `slice_start_arg`，以及 `server` 块的 `listen` + `ssl_protocols` / `ssl_ciphers` / `ssl_session_cache` 等 per-vhost TLS 策略（翻译到 `[[tls.sni]]` 的独立 `listen` 端点）。

> **不支持参数的启动期报错口径**（`--check` 同样覆盖，均带文件与行号，沿用 `deny_unknown_fields` 与诚实性纪律，绝不静默忽略）：
> ① `image_filter` 的 `sharpen` / `transparency` 等无旋钮参数、以及配了 `[static] image_filter` 但未编译 `image-filter` feature → 启动期报错；
> ② 同一 `listen` 上出现冲突的 per-vhost TLS 参数 → 报错并提示"同端口无法按 SNI 切换，请给该 vhost 单独 listen"；`[[tls.sni]]` 出现策略键却缺 `listen`、`ssl_early_data` 等无对应键 → 启动期报错；
> ③ `worker_processes > 1` 在 Windows → 返回 `Unsupported`（无 fork 语义）；
> ④ `slice` 的多段 Range / 后缀 Range / `If-Range` 请求**透传（不切片）**，不属报错；切片只存内存不落盘、不与 `cache_lock` / `use_stale` 联动。

