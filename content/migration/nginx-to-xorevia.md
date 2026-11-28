---
title: 从 nginx 迁移
description: 把现有 nginx.conf 部署逐步搬到 Xorevia：指令映射、9 个场景配方、feature 选择与诚实的缺口清单。
section: migration
order: 1
---

# 17 · Nginx 迁移指南（nginx.conf → Xorevia 代码）

> 本文回答"我有一份 nginx 配置，怎么在 Xorevia 里得到**客户端可观察到的同一行为**"。
> 只写**已被代码证实**的映射；没有等价物的一律进 [§5 缺口表](#5-缺口表与明确不做)，不发明开关。
> 对齐矩阵（能力清单与包分层）见 14；线缆契约见 05。

---

## 1. 迁移的三条总则

| nginx | Xorevia | 迁移动作 |
|-------|------|----------|
| `nginx.conf` 指令树 | **没有配置文件**；每个开关是 `ServerConfig` 字段、Builder 方法或中间件构造参数 | 把每条指令翻译成一次 Rust 调用；装配在 `src/apps/app-shared/src/lib.rs::build()` 或你自己的 `App` |
| 模块编译档位（core / 标准 / `--with-*` / 动态模块） | **组件 crate + feature**（组件按需编译） | 选择依赖包：`xorevia-lite`（内核）/ `xorevia-standard`（标准 12 项）/ `xorevia-full`（全开）；或直接依赖门面 `xorevia` 并逐项开 feature |
| master/worker + `reload`/`USR2` | 单进程 tokio 线程池，**配置在启动期冻结** | 没有热更新；改行为 = 重新编译/重启。不要寻找 `hot-reload` / `tls-reload`（已作为假开关删除） |

模块化口径：**能力 = feature，模块 = crate**。本文每条配方都会给出所需的 feature；
打开后客户端若观察不到差别，这个 feature 就不该存在（诚实性纪律，14 §1）。

---

## 2. 指令 → Xorevia 总表

### 2.1 进程、监听与超时

| nginx | Xorevia | 备注 |
|-------|------|------|
| `worker_processes auto` | `Runtime::worker_threads(n)` | **线程不是进程**；`ServerConfig::worker_threads` 只用于自述 |
| `worker_connections 1024` | `ServerConfig::max_connections` | 超出在 accept 前直接拒绝并计数 |
| `listen 8080` | `App::listen("127.0.0.1:8080")` / `listen_str` | 可多次调用叠加多端口 |
| `listen 443 ssl` | `App::listen_tls(addr)` + `App::tls(TlsConfig)` | feature `tls` |
| `listen ... backlog=2048` | `ServerConfig::backlog` | 经 `socket2` 在每条绑定路径真实生效 |
| `listen ... reuseport` | feature `reuseport` + `ServerConfig::listeners` | 仅 Unix；`listeners > 1` 而条件不满足时**启动报错**，不会静默绑一个 |
| `listen [::]:80 ipv6only=on\|off` | `ServerConfig::dual_stack`（独立版 `[server] dual_stack`，默认 `false` = `ipv6only=on`） | 2026-11-14：`IPV6_V6ONLY` 显式下发，不再跟随内核默认（Linux/Windows 默认相反）；双栈下 v4 客户端表现为 `::ffff:a.b.c.d`（消费点统一还原） |
| `keepalive_timeout 65s` | `ServerConfig::keepalive_idle` | 只约束"等下一个请求首字节"，不被 `read_timeout` 钳制 |
| `keepalive_requests 1000` | `ServerConfig::max_keepalive_requests` | 到上限时最后一条响应带 `Connection: close` |
| `client_header_timeout` / `client_body_timeout` | `ServerConfig::read_timeout` | **一个预算**管"已经开始收的请求"；空闲期归 `keepalive_idle` |
| `send_timeout` | `ServerConfig::write_timeout` | 是**整次响应写出**预算，不是单次写；大文件要放大 |
| `client_max_body_size 2m` | `ServerConfig::max_body_bytes` + `BodyLimit` | 连接层 413 / 业务级 413 |
| `large_client_header_buffers` | `max_head_bytes` / `max_headers` / `max_line_bytes` / `max_uri_bytes` | 431 / 414 |
| `server_tokens off` | `ServerConfig::server_header = None` | 或用 `set_service` 改名字 |
| `server_name`（虚拟主机） | `Vhost::new(&["a.example", "*.a.example", r"~^(\d+)\.example\.com$"], endpoint)?` + `App::vhosts(table)` | feature `vhost`；精确/一级通配/顶级域通配/正则 `~` `~*`/默认服务器。正则捕获组不注入 `$1`；每个站点是独立 `Router`（`Router` 可直接当 `Endpoint`） |

### 2.2 静态资源

| nginx | Xorevia | 备注 |
|-------|------|------|
| `root /var/www` + `location /` | `App::serve_dir("/var/www", "/")` 或 `ServeDir::new().dir("/", "/var/www")` | **前缀在前**；`/` 挂载兜底 |
| `index index.html` | `ServeDir::index_names(&["index.html"])` | 按序探测 |
| `try_files $uri $uri/ /index.html` | `ServeDir::try_files(&["$uri", "$uri/", "/index.html", "=404"])?`（独立版 `[static] try_files`） | 候选只支持 `$uri` / `$uri/` / `$uri<后缀>` / 字面 `/path` / 末尾 `=code`；**不回退到动态 location**（用 `App::fallback`）；配了它就不再走 `spa_mode` |
| `try_files $uri =404`（保留 404） | `ServeDir::try_files(&["$uri", "=404"])?` | 与 `spa_mode` 的"带扩展名不回退"启发式不同：显式列 `=404` 才是硬 404 |
| `random_index on` | `ServeDir::random_index(true)` | 与 nginx 一致先于 `index`；跳过 `.` 开头与 `deny_prefixes` 命中的名字 |
| `autoindex on` | `ServeDir::dir_listing(true)` | 运行时开关；列表页不带校验器/`Accept-Ranges` |
| `autoindex_format html\|xml\|json\|jsonp` | `ServeDir::dir_format(DirFormat::…)`（或独立版 `[static] autoindex_format`） | 字段与 nginx 同义；JSONP 的回调名要合法，否则 400（nginx 原样回显） |
| `location /downloads { ... }` | `ServeDir::download_dir("/downloads", path)` | 加 `Content-Disposition: attachment` |
| `add_header Cache-Control ...`（静态） | `CachePolicy`（`Immutable` / `Revalidate` / `MaxAge` / `NoStore`） | feature `cache-control`；动态响应用 §2.5 的 `Headers` |
| `gzip on` | feature `compress` + `Compression::new::<S>()` | 只压 `Body::Fixed`；未声明 `Accept-Encoding` 不压 |
| `gzip_static on\|off\|always` | `ServeDir::precompressed(true/false)` / `precompressed_mode(Precompressed::Always)`（默认 `On`） | **运行时**开关；`On` 按 `Accept-Encoding` 选磁盘上的 `.br`/`.gz`，`Always` 完全不看请求头（br 优先） |
| `gzip_min_length` / `gzip_comp_level` | `Compression::builder().min_size(n).quality(q)`；静态侧 `compress_threshold(min, q)` | |
| Range（默认支持） | feature `range` | 单段/后缀/开尾/多段均支持，区间数上限 `max_ranges`（默认 16，超限忽略 Range 回 200）；关闭时恒 200 全量 |

### 2.3 反向代理

| nginx | Xorevia | 备注 |
|-------|------|------|
| `location /api/ { proxy_pass http://up; }` | `App::proxy("/api", Proxy::to("http://up")?)` | feature `proxy`；**不做前缀剥离**，上游看到原始路径 |
| 独立版 TOML：`[[proxy.route]] location = "/api/" proxy_pass = "http://up"` + `[[proxy.upstream]] name = "up"` | 直接交给 `xorevia --config config.toml` | `[proxy]`（别名 `[http]`）；同一字段集合，见 [08-配置项参考](/reference/config-keys) |
| nginx.conf：`http { upstream up { …; } server { location /api/ { proxy_pass http://up; } } }` | `xorevia --nginx-conf nginx.conf` | 由 `nginx_conf.rs` 翻译到同一 `[proxy]` 模型；`upstream` / `location`（`=` / 前缀 / `^~` / `~` / `~*` / `@named`，含**任意层级嵌套继承**，`proxy_set_header` 整组覆盖）/ `proxy_pass`（可带 URI 路径改写）/ `proxy_set_header` / 三档超时 / `proxy_buffering` / `proxy_http_version` / 缓冲三件套 / `proxy_next_upstream*` / `proxy_redirect` / `proxy_cache*`（含 `proxy_cache_purge`）/ 上游 `keepalive`/`keepalive_requests`/`zone`/`resolver`/`resolver_timeout` / 逐台健康参数 / `proxy_ssl_trusted_certificate` / location 内 `rewrite`/`return`/`set`/`break`/`if` 改写链已支持 |
| `grpc_pass grpc://up` / `grpcs://up` | 同上：`[[proxy.route]] grpc_pass = "grpc://up"` | feature `grpc`；gRPC 分组支持多台上游（`round_robin` / `least_conn`，按台数上限失败切换）；`grpcs` 需 `grpc-tls-upstream` + `[proxy.route.tls] trust_root` |
| `upstream up { server a; server b; }` | `Proxy::upstreams(&[("a", 80), ("b", 80)])` | 平滑加权轮询 + 被动失败摘除 |
| `upstream { least_conn; }` | `ProxyPolicy::default().least_conn()` + `Proxy::upstreams_with(...)` | 在途请求数由 `Pick` 的 Drop 归还（请求被取消也不泄漏） |
| `upstream { ip_hash; }` | `ProxyPolicy::default().hash_on(HashKey::ClientIp)` | IPv4 按前三段（/24）粘滞，IPv6 按整个地址；哈希函数是 FNV-1a，迁移后**首次会重新分布一次** |
| `upstream { hash $http_x_key; }` | `.hash_on(HashKey::Header("x-key".into()))` / `.hash_on(HashKey::Uri)` | 同键恒定同上游；键缺失时哈希空串（与 nginx 同语义：会集中在同一台） |
| `proxy_pass https://up` | `Proxy::with(Origin::parse("https://up")?, policy)` + `UpstreamTls::from_root_pem(...)` | feature `proxy-tls-upstream`；链与主机名**永远校验**，没配信任根 → 501（拨号前），不降级明文 |
| `proxy_set_header Host $host` | `ProxyPolicy { preserve_host: true, .. }` | 默认改写成上游 authority |
| `proxy_connect_timeout` / `proxy_read_timeout` / `proxy_send_timeout` | `ProxyPolicy::{connect_timeout, read_timeout, write_timeout}` | |
| `proxy_buffering on` | `Streaming::Buffer` | 全读完再回，可复用连接 |
| `proxy_buffering off` | `Streaming::ChunkedOnly` 或 `Streaming::Always` | 上游 chunked 才逐块下行 / 一律逐块下行；独立版配置面固定映射到 `Always` |
| `proxy_buffers 8 4k;` / `proxy_busy_buffers_size 16k;` | ✅ 接到转发路径 | `proxy_buffer_size` → `head_limits.max_head_bytes`；`proxy_buffers` 的块大小与 `proxy_busy_buffers_size`（优先）→ 流式下行单块上限 `max_chunk_bytes`；块数 `N` 无池化旋钮，只校验语法。`proxy_temp_path` / `proxy_max_temp_file_size` / `proxy_temp_file_write_size` 明确报错（本实现不落临时文件） |
| `proxy_cache_path /var/cache/xorevia levels=1:2 inactive=10m max_size=1g;` | ✅ `ProxyCache::cache_path(...)` + `disk` 后端 | 磁盘持久化，重启后仍命中；`max_size` 淘汰与 `inactive` 清理见 `xorevia-proxy-cache::disk`。`keys_zone` / `min_free` / `use_temp_path` 只校验语法（单进程无共享内存、不落临时文件） |
| `proxy_ssl_verify off` / `proxy_ssl_server_name off` | ❌ 启动期报错 | 本实现恒校验链与主机名、恒发 SNI；关闭这两个语义没有旋钮，宁可拒绝也不静默降级 |
| `proxy_next_upstream ...` | `ProxyPolicy::max_attempts` + 被动失败 | **只对 GET/HEAD/OPTIONS 重试**；写请求可能已送达就不重试 |
| `add_header X-Forwarded-For ...` | 代理自动维护 `X-Forwarded-For` / `-Proto` / `-Host` | 逐跳头（`Connection`、`TE`、`Upgrade`…）一律剥离 |
| `proxy_cache` / `proxy_store` | ⚠️ 部分（进程内 + 磁盘） | `ProxyCache` 提供完整缓存层：`proxy_cache_valid` / `_methods` / `_bypass` / `proxy_no_cache` / `_use_stale` / `_revalidate` / `_key`（自定义键，nginx 变量语法）/ `_lock`（请求合并）/ `_min_uses` / `_purge`（`PURGE` 精确键删除），以及 `proxy_cache_path` 的磁盘持久化（重启后仍命中）。**跨进程共享缓存**（`keys_zone` 语义）无实现；`proxy_store` 未做 |
| `listen ... proxy_protocol` | ✅ 明文监听支持（v1/v2） | `ServerConfig::proxy_protocol = true`（独立版 `[server] proxy_protocol`）：连接层剥头，`$remote_addr`/ACL/限流看到真实客户端；缺失或非法一律 400。**TLS 监听不支持**（见 13 C-44） |
| `sticky cookie srv_id expires=1h` | ✅ `ProxyPolicy::sticky(StickyCookie::new()…)` | 上游 ID = `md5(地址)` 的十六进制（nginx 同口径），写进 Cookie；目标不可用时回退正常选路。无 `sticky route` / `sticky learn` |
| `proxy_cache_min_uses 3;` | ✅ `ProxyCache::min_uses(3)` | **首次命中在第 4 次请求**（"恰好达标"的那次仍回源写入，nginx 同口径）；达标前条目已在缓存里但不可见 |
| `proxy_next_upstream_timeout 10s;` | ✅ `ProxyPolicy::next_upstream_timeout(Duration::from_secs(10))` | 从第一次尝试开始计时；超时后即使还有次数预算也不再换台；`ZERO` = 不限时（nginx 默认） |
| `proxy_next_upstream_tries 3;` | ✅ `ProxyPolicy::max_attempts(3)` | 与 nginx 同口径：**总尝试次数（含第一次）**，且被**上游台数**钳制（`min(N, 台数)`）。`0`（默认）= 每台各试一次。一台上游时绝不重试同一台 |
| `proxy_next_upstream error timeout http_502;` | ✅ `NextUpstream::parse(&["error","timeout","http_502"])` | nginx 口径：只有 POST/LOCK/PATCH 算非幂等（PUT/DELETE **可以**换台重试）；`http_403`/`http_404` 不计入上游失败；`invalid_header`/`updating` 在本仓构造期报错（没有对应失败类型） |
| `proxy_set_header X-Foo bar;` | ✅ `ProxyPolicy::set_headers(SetHeaders::new().set("X-Foo", "bar"))` | 值可用 nginx 变量语法（`$host` / `$scheme` / `$request_uri` / `$http_*`）；**空值 = 删除该头**；同名规则只留一条 |
| `proxy_set_header Host $host;` | ✅ `ProxyPolicy::preserve_host(true)` | `Host` 走单独的开关（两套机制并存会打架，`set("Host", …)` 直接报错） |
| `proxy_hide_header X-Internal;` | ✅ `ProxyPolicy::visibility(HeaderVisibility::new().hide("X-Internal"))` | nginx 的**默认隐藏集**（`Date`/`Server`/`X-Pad`/`X-Accel-*`）始终生效；`hide` 是追加 |
| `proxy_pass_header X-Accel-Expires;` | ✅ `HeaderVisibility::new().pass("X-Accel-Expires")` | 取消默认隐藏（nginx 用 `pass` 逐个从隐藏集里置空） |
| `proxy_ignore_headers Set-Cookie;` | ✅ `HeaderVisibility::new().ignore("Set-Cookie")` | `ignore` **不等于** `hide`：被 ignore 的头照常发给客户端，只是不参与处理；名字不在 nginx 允许名单里则构造期报错 |
| `return 301 /new;` | ✅ `Rewrite::new().redirect(301, "/new")` | 301 + `Location`；单参数 URL 是 **302**（nginx 口径） |
| `return 200 "text";` | ✅ `Rewrite::new().response(200, "text")` | 200 + 报体 `text` |
| `return 404;` | ✅ `Rewrite::new().status(404)` | 404，空报体 |
| `set $var value;` | ✅ `Rewrite::new().set("var", "value")` | 请求级变量；下游要用 `$var` 得先挂 `Rewrite::vars()`（`Headers::named`） |
| `break;` | ✅ `Rewrite::new().break_()` | 停止本指令链 |
| `rewrite ^/old/(.*) /new/$1 permanent;` | ✅ `Rewrite::new().rewrite(r"^/old/(.*)", "/new/$1", Flag::Permanent)?` | 正则用常开的 `xorevia-regex`；`$1`..`$9` 只在替换串内可用；`last` 之后的重新 location 匹配由下游路由完成 |
| `max_conns` | ✅ `ProxyPolicy::max_conns(n)` | 达到上限的上游被跳过（nginx 开源版行为），全满 → 503；**无等待队列**（`queue` 是 nginx Plus 功能） |
| `hash $key`（不带 consistent） | ✅ `ProxyPolicy::hash_on(HashKey::…)` | 落点与 nginx 一致（`(crc32(KEY) >> 16) & 0x7fff` 累加 + 总权重取模）；空键或单台上游时与 nginx 一样退回轮询 |
| `hash $key consistent` | ✅ `ProxyPolicy::hash_consistent(HashKey::…)` | ketama 口径（CRC32 + `weight*160` 虚拟节点），**落点与 nginx 逐键一致**（钉住的测试用 200 组独立复算的 nginx 参考值比对）；nginx 迁移时用这一条，而不是普通 `hash`（普通 `hash` 的落点与 nginx 不同，会洗一遍键） |
| WebSocket 反代 | ✅ 双向隧道（默认开） | `ProxyPolicy::websocket(true)`：101 逐字节回写、握手夹带首帧转发、`Connection`/`Upgrade` 不会被逐跳头规则吃掉；`websocket(false)` 时回到 501 |
| 流式/文件式请求体上行 | ❌ 显式 501 | 请求体只支持已完整物化的 `Fixed`；与响应并发搬运尚未做 |
| `scgi_pass` | ✅ 基础转发 | `Scgi::new("host:port")?.prefix("/app")?.layer()`；只支持 Fixed 请求体，无连接池 |
| `uwsgi_pass` | ✅ 基础转发 | `Uwsgi::new("host:port")?.prefix("/app")?.layer()`；同上，modifier1=0 |
| `fastcgi_pass` | ✅ 基础转发 | `Fastcgi::new("host:port")?.prefix("/app")?.layer()`；记录流 + END_REQUEST，Fixed 请求体 |

> 代理失败的状态码是**可区分的**：连不上/上游报文非法/超限 → 502，超时 → 504，
> 全部上游被摘除 → 503，未实现 → 501。绝不返回 200 或半个成功响应。

### 2.4 访问控制与客户端 IP

| nginx | Xorevia | 备注 |
|-------|------|------|
| `allow 10.0.0.0/8; deny all;` | `Acl::new().allow_ip("10.0.0.0/8")?.default_deny()` | feature `access`；首匹配判决 |
| `deny 1.2.3.4;` | `.deny_ip("1.2.3.4")?` | 单 IP 可用 `/32` 或裸地址 |
| `location /admin { deny ...; }` | `App::use_middleware_at("/admin", Arc::new(acl))` | **只包裹该前缀下已注册路由**，`/adminx` 不命中 |
| 路径规则 | `Rule::deny().path_prefix("/private").build()?` | feature `access-path` |
| 头部规则 | `Rule::deny().header("user-agent", ValueMatch::Prefix("curl"))` | feature `access-path` |
| 动态封禁 | `Acl::dynamic()` / `xorevia::acl::ban(&acl, cidr, ttl)` | feature `access-dynamic`；进程内，无跨进程共享 |
| `set_real_ip_from 10.0.0.0/8;` | `RealIp::new().trust("10.0.0.0/8")?` | feature `realip`；**只有直连对端在可信网段才看代理头** |
| `real_ip_header X-Forwarded-For;` | `.header(RealIpHeader::XForwardedFor)` | 默认 `X-Real-IP`，与 nginx 一致 |
| `real_ip_recursive on;` | `.recursive(true)` | 关：取 XFF 最右；开：从右往左跳过可信项 |
| `valid_referers none blocked example.com *.example.com;` + `if ($invalid_referer)` | `Referer::new().none().blocked().server_names(&["example.com", "*.example.com"])?.layer()` | feature `referer`；默认 403，`enforce(false)` 只写 `$invalid_referer`；无正则名字、无 `server_names` 关键字 |

`RealIp` 是**改写中间件**：把 `remote_addr` 与 `PeerInfo.addr` 一起换成还原值，并强制
`trust_proxy = false`，后续提取器/限流/审计读到的都是同一个地址。公网客户端自带
`X-Forwarded-For: 127.0.0.1` 不会改变任何东西（直连对端不可信 → 整条头被忽略）。
### 2.5 响应头与缓存策略（动态响应）

| nginx | Xorevia | 备注 |
|-------|------|------|
| `add_header X-Frame-Options DENY;` | `Headers::new().add("X-Frame-Options", "DENY")?` | feature `headers`；默认只作用于 200/201/204/206/301/302/303/304/307/308 |
| `add_header ... always;` | `.add_always(name, value)?` | 覆盖 4xx/5xx |
| `expires 1h;` | `.expires(Expiry::Access(Duration::from_secs(3600)))` | 同时写 `Expires` + `Cache-Control: max-age=3600` |
| `expires epoch;` / `expires max;` / `expires off;` | `Expiry::Epoch` / `Expiry::Max` / `Expiry::Off` | `Epoch` = `no-cache` |
| `expires modified +1d;` | `Expiry::Modified(Duration::from_secs(86400))` | 以响应 `Last-Modified` 为基准，缺失则用当前时间 |
| 变量 `$remote_addr` / `$request_id` / `$host` / `$uri` / `$status` | 同名模板（`xorevia-vars`） | 另有 `$remote_port`/`$request_uri`/`$query_string`/`$scheme`/`$request_method`/`$server_protocol`/`$body_bytes_sent`/`$request_length`/`$request_time`/`$time_local`/`$time_iso8601`/`$remote_user`/`$request`/`$upstream_addr`/`$upstream_status`/`$server_addr`/`$server_port`/`$server_name`/`$connection`/`$connection_requests` + `$arg_<name>` / `$http_<name>` / `$sent_http_<name>`；`$` 转义写 `$$` |
| `map` / `geo` 定义的变量 | `Headers::named(Arc<Geo>)` / `Format::compile_with(fmt, &geo)` | feature `geo`；`$name` 必须在构造期已定义，拼错立即报错 |
| `split_clients` 变量 | `SplitClients::new("variant", key_template)?.part(50.0, "a")?.build()?`，再交给 `Headers::named` / `Format::compile_with` | feature `split-clients`；同一个键永远同一桶 |
| `modern_browser` / `ancient_browser` / `$msie` | `Browser::new().modern(Family::Chrome, "100")?.ancient(Family::Msie, "9")?.build()`，再交给 `Headers::named` / `Format::compile_with` | feature `browser`；只识别 msie/gecko/opera/safari/chrome，UA 可伪造，不能用于权限 |
| `$upstream_*`（真实代理值） | ✅ `Facts` 的 `upstream_addr` / `upstream_status` 等字段 | 代理每次尝试（含被换掉的台）都回填地址/状态/耗时；`$upstream_cache_status` 来自缓存的 `X-Cache` |

安全边界：头名必须是 RFC token，字面值里的 CR/LF/NUL 在构造期拒绝，变量展开后的控制字符
会被剥掉——头值可能来自外部请求头，不能让它改写响应分帧。

### 2.5b 响应表示：gunzip 与 charset

| nginx | Xorevia | 备注 |
|-------|------|------|
| `gunzip on;` | `Gunzip::new().max_output(8 * 1024 * 1024).layer()` | feature `gunzip`；客户端**不接受** gzip 时才解压 `Body::Fixed` 的 gzip 表示；文件/流式原样保留 |
| `charset utf-8;` | `Charset::new("utf-8")?.layer()` | feature `charset`；只给文本类 `Content-Type` 补 `charset=`，**不做重编码** |
| `charset_types ...;` | `.types(&["text/html", "application/json"])` | 覆盖默认类型集合 |
| `source_charset` / `charset_map` | ❌ | 需要完整字符集转换表，刻意不做；在业务侧保证字节与声明一致 |

### 2.6 限流与并发

| nginx | Xorevia | 备注 |
|-------|------|------|
| `limit_conn_zone $binary_remote_addr zone=addr:10m;` + `limit_conn addr 10;` | `LimitConn::per_ip::<S>(10)` | feature `limit-conn`；**在途请求数**，不是 TCP 连接生命周期 |
| `limit_conn_zone $http_x_api_key ...` | `LimitConn::per_header::<S>(limit, "x-api-key")` | 头缺失/为空 → 不限制（与 nginx "变量为空跳过"一致） |
| 按路径限并发 | `LimitConn::new(limit, ConnKey::Path)` | 解码后的路径 |
| `limit_conn_status 429;` | `.with_status(StatusCode::TOO_MANY_REQUESTS)` | 默认 503 + `Retry-After: 1` |
| `limit_req_zone ... rate=10r/s;` + `limit_req burst=20;` | `RateLimit::per_ip(20, 10)`（令牌桶，`burst` ⇒ 容量）或 `.leaky_bucket()`（nginx 精确算法，`burst` ⇒ 允许超出的请求个数） | nginx 默认是漏桶，要完全对齐请加 `.leaky_bucket()`；`nodelay` 关键字 ⇒ `.nodelay(true)` |
| `limit_req ... nodelay;` | 默认行为即立即放行；需要延迟队列时用 `RateLimit::new(...).nodelay(false).layer()` | `nodelay(false)` 近似 nginx 延迟队列；精确 zone 共享仍未实现 |
| 全局并发上限 | `MaxConcurrency::new::<S>(n)` | 保护进程；`LimitConn` 保护某个维度 |

`LimitConn` 的计数在**响应生成完毕**时归还；SSE/WebSocket 在响应头产出后就不再计入。
不要用它承诺"限制同时在线的流式连接数"（边界见 13 §A）。

### 2.7 TLS

| nginx | Xorevia | 备注 |
|-------|------|------|
| `ssl_certificate` / `ssl_certificate_key` | `TlsConfig::from_files(cert, key)?` + `.watch_cert_files(..)` 或 `TlsAcceptor::reload_certificates*` | feature `tls`；证书/私钥可热更新，失败保留旧证书 |
| `ssl_protocols TLSv1.2 TLSv1.3;` | `TlsConfig::protocols(&[TlsVersion::Tls12, TlsVersion::Tls13])` / `.allow_tls12()` | 默认只允许 TLS 1.3；TLS1.0/1.1 写进配置报错 |
| `ssl_ciphers HIGH:!aNULL;` / `ssl_conf_command Ciphersuites ...` | `.ciphers(spec)?` / `.tls13_ciphersuites(spec)?` | 只覆盖 rustls-ring 实有的套件，未知名报错 |
| `ssl_ecdh_curve X25519:P-256;` | `.ecdh_curves("X25519:P-256")?` | `P-521` 等 ring 不支持的曲线报错 |
| `ssl_client_certificate` + `ssl_verify_client on\|optional\|optional_no_ca;` | `.with_client_ca(pems)` + `.verify_client(ClientVerify::…)` | `optional_no_ca` 接受任意叶子但**仍验握手签名**；没有"完全跳过校验"开关 |
| `ssl_verify_depth 2;` | `.verify_depth(2)` | 按"中间证书数 + 1"近似；未配置 = 不限（nginx 默认 1） |
| `ssl_session_cache shared:SSL:10m;` / `ssl_session_timeout 5m;` / `ssl_session_tickets on;` | `.session_cache(SessionCache::shared("SSL", 10<<20))` / `.session_timeout(d)` / `.session_tickets(bool)` | `shared` 按 1MB≈4000 会话换算；`off` 连 ticket 一起关 |
| `ssl_stapling on;` | `.ocsp_stapling_file(der)?` + `.ocsp_refresh(OcspRefresh::new(..))` | 下发 + 后台刷新；刷新失败保留旧 staple |
| `ssl_stapling_verify on;` / `ssl_trusted_certificate ca.pem;` | `.ocsp_verify(true)` + `.ocsp_trusted_certificate(&[pem])?` | 校验响应签名、签名者链（委托 responder 需 `id-kp-OCSPSigning`）、`CertID` 绑定（serial + SHA-1 `issuerNameHash`/`issuerKeyHash`，只支持 SHA-1 CertID）、`thisUpdate`/`nextUpdate` 新鲜度；缺信任锚启动报错 |
| `ssl_reject_handshake on;` | `.reject_handshake(true)` | 整个监听都拒绝（所有客户端 fatal alert） |
| 某些 vhost 的 `ssl_reject_handshake on;` | `.reject_sni("old.example.com")` / `.reject_sni("*.blackhole.test")` | 只拒绝命中 SNI 名单的连接；名字支持精确与一级通配 |
| 多 `server_name` + 多证书 | `TlsConfig::add_sni_files(name, cert, key)?` / `.add_sni(..)` | 选择顺序同 nginx：精确 → 一级通配（最长后缀优先）→ 默认证书；与 mTLS 可叠加 |
| 各 vhost 不同的 `ssl_protocols` / `ssl_ciphers` / `ssl_session_cache` | `TlsConfig::for_vhost("api.example.com")?` 派生**独立监听端点**，再 `.protocols(..)` / `.ciphers(..)` / `.session_cache(..)`；第十四批已接进 `Server::with_tls_for(addr, acceptor)` / `App::tls_for(addr, TlsConfig)`（独立版 `[[tls.sni]]` 增 `listen`/`protocols`/`ciphers`/`tls13_ciphersuites`/`session_cache`/`session_timeout`） | rustls 的协议/套件/会话在 `ServerConfig` 级，同端口按 SNI 切不了（**不适用**）；等价路径是每个 `server` 一个独立 `listen` 端点，同一 `listen` 上冲突参数启动期报错。派生端点只带该 vhost 证书与其专属 staple（不继承文件轮询与 `ocsp_refresh`） |
| 证书热更新接线 | 主干先取 `acceptor.reload_handle()?`，reload 动作里调用 `handle.reload_certificates_from_files(..)` / `handle.reload_sni_certificate(..)` | 句柄是 `Arc` 语义，acceptor 移交派发器后仍有效；单项失败保留旧证书。`xorevia-rt` 集成由主干另行完成 |

> standalone 版这些键都已在 `[tls]` 段接好（见 [08 §7](/reference/config-keys) 的 `[tls]` 表）；
> `ssl_early_data` 不提供（tokio-rustls 不把 0-RTT 数据交给应用）。

### 2.8 观测、升级与错误页

| nginx | Xorevia | 备注 |
|-------|------|------|
| `access_log` + `log_format` | `Format::compile(fmt)?` + `AccessLog::stdout(format)` / `file(format, path)` | feature `access-log`；变量见 §2.5，失败 sink 会停用并计数（不拖慢请求） |
| `stub_status` | `/api/_metrics` | JSON 或 `?format=prometheus` |
| `return 301 https://...` | `RedirectHttps` | 301/307；可按前缀 exempt |
| `error_page 404 /404.html;` | `ErrorPages::new().on(StatusCode::NOT_FOUND, "/404.html")` + `App::error_pages(pages)` | feature `error-page`；目标必须是进程内路径；默认保留原状态码，`on_with_status` 对应 `=code` |
| `error_page 500 502 503 504 /50x.html;` | `.on_many(&[...], "/50x.html")?` 或 `.fallback("/50x.html")?` | `fallback` 是"其它错误统一页"（比逐条列出更宽，按需选择） |
| `recursive_error_pages on;` | `.recursive(true)` | 默认 off；错误页自身失败时退回原错误，绝不循环 |
| `rewrite` / `set` / `if` | ✅ `Rewrite`（feature `rewrite`） | `return` / `set` / `break` / 正则 `rewrite` / `if` 条件块都有；`last` 的二次 location 匹配交给下游路由 |
| `map` / `geo` | `xorevia-geo`：`Table` + `Geo::define`，消费方用 `NamedSource` | feature `geo`；CIDR（geo）+ 精确字符串 / 正则键 `~` `~*`（map） |
| `auth_basic` / `auth_basic_user_file` | `BasicAuth::from_file(path)?.realm(realm)` | feature `basic-auth`；支持明文 / `{SHA}` / `$apr1$`（Apache MD5）/ **bcrypt**（`$2a$`/`$2b$`/`$2y$`）/ `$1$` / `$5$` / `$6$`；只有 DES crypt 在加载期明确报错 |
| `auth_request /auth;` | `AuthRequest::new("/auth", Arc::new(auth_router)).layer()` | feature `auth-request`；2xx 放行、401/403 原样返回、其它 500；转发 `X-Original-URI/Method` |
| `secure_link $arg_md5,$arg_expires;` + `secure_link_md5 "$secure_link_expires$uri secret";` | 新链接用 `SecureLink::new("$arg_sig,$arg_expires", "$secure_link_expires$uri", secret)?.prefix("/download")?.layer()`；旧配置显式 `SecureLink::nginx_md5(...)` | feature `secure-link`；默认 HMAC-SHA256，MD5 仅为迁移兼容；非法 403、过期 410；prefix 在中间件内部匹配，覆盖晚挂载路由与静态 fallback。**不支持旧式 `secure_link_secret`** |
| `empty_gif;` | `app.get("/pixel.gif", xorevia::empty_gif::handler)` | feature `empty-gif`；43 字节 GIF89a，无校验器 |
| `mirror /mirror;` | `Mirror::new(Arc::new(router)).layer()` | feature `mirror`；异步副本，响应丢弃；只复制 `Body::Fixed`，Upgrade 不镜像 |
| `sub_filter old new;` | `SubFilter::new().replace("old", "new")?.layer()` | feature `sub-filter`；默认大小写不敏感 + 只替换一次；只处理 `Body::Fixed` |
| `add_before_body` / `add_after_body` | `Addition::new().before(b"...").after(b"...").layer()` | feature `addition`；字面字节，默认 `text/html`，只处理 `Body::Fixed` |

### 2.9 邮件代理（`ngx_mail_*`）

| nginx | Xorevia | 备注 |
|-------|------|------|
| `mail {}` / `server {}` / `listen` / `protocol` | 独立版 `[mail]` + `[[mail.listeners]]`（`mail` feature）；代码装配用 `MailServer::listen_starttls` / `listen_tls` | 上游地址来自 auth_http 的 `Auth-Server`/`Auth-Port`，**没有 `proxy_pass` 可配** |
| `auth_http` / `auth_http_header` / `auth_http_timeout` | `[mail] auth_http` / `[mail.auth_http_headers]` / `auth_http_timeout` | 只支持 `http://`（https 回调未实现） |
| `starttls off\|on\|only` + `ssl_certificate(_key)` | `[[mail.listeners]] starttls` + `cert`/`key` | 需要 `mail-tls`；`only` 下明文只放行能力/STARTTLS/退出类命令 |
| `timeout` / `max_errors` | `[mail] timeout` / `max_errors` | `timeout` 是**空闲**超时（非总时长） |
| `xclient` / `proxy_pass_error_message` | `[mail] xclient` / `proxy_pass_error_message` | `xclient` 仅 SMTP 生效 |
| `access_log` / `log_format` | `[mail] access_log` / `access_log_format` / `access_log_path`（`$mail_*` 变量） | 默认开、写 stdout；未知变量启动期报错 |

---

## 3. 迁移配方（按典型站点组织）

所有片段都假设 `use xorevia::prelude::*;`，装配入口是一个返回 `App<S>` 的函数。
feature 名单指**门面** `xorevia` 的 feature；用预设包时换成对应包名即可（§4）。

### R1 静态站点 + SPA

```rust
let app = App::new()
    .serve_engine(
        ServeDir::new()
            .dir("/", "/var/www/site")
            .index_names(&["index.html"])
            .spa_mode(SpaMode::Index)
            .exclude_prefix("/api")
            .cache_policy(CachePolicy::MaxAge(Duration::from_secs(3600)))
            .dir_listing(false),
        "/",
    )
    .listen("0.0.0.0:8080");
```

所需 feature：`static-engine`（+ `cache-control` 才会下发 `Cache-Control`，+ `range` 才有 206/416）。
对应 nginx：`root` / `index` / `try_files ... /index.html` / `autoindex off`。

### R2 反向代理一个 API 前缀

```rust
let policy = ProxyPolicy {
    streaming: Streaming::ChunkedOnly,   // 上游 chunked 就逐块下行
    preserve_host: true,                 // 对应 proxy_set_header Host $host
    ..ProxyPolicy::default()
};
let upstream = Proxy::upstreams_with(&[("10.0.0.11", 9000), ("10.0.0.12", 9000)], policy)?;

let app = App::new()
    .route(Method::GET, "/healthz", || async { "ok" })
    .proxy("/api", upstream)
    .listen("0.0.0.0:8080");
```

所需 feature：`proxy`（https 上游再加 `proxy-tls-upstream` 与 `UpstreamTls`）。
注意：`/api` 下**所有**方法与路径都转给上游；不要在同一个前缀再注册路由（先注册者优先，行为容易混淆）。
需要剥前缀时，在代理路由外层用 `use_middleware_at` 加一个请求改写层。

### R3 只允许内网访问 / 动态封禁

```rust
let mut acl = Acl::new()
    .allow_ip("10.0.0.0/8")?
    .allow_ip("192.168.0.0/16")?
    .default_deny();

let app = App::new()
    .route(Method::GET, "/admin/stats", admin_stats)
    .use_middleware_at("/admin", Arc::new(acl.clone()))
    .listen("0.0.0.0:8080");

// 运行期封禁（例如从风控任务调用）：
xorevia::acl::ban(&acl, "203.0.113.7/32", Duration::from_secs(600))?;
```

所需 feature：`access`（路径/头部规则加 `access-path`，运行期封禁加 `access-dynamic`）。
未信任代理时客户端自带的 `X-Forwarded-For` 会被整条丢弃，判决只看 TCP 对端——
这正是"公网用户不能自称内网"的保证。

### R4 站在负载均衡后面还原真实 IP

```rust
let app = App::new()
    .use_middleware(
        RealIp::new()
            .trust("10.0.0.0/8")?                 // set_real_ip_from
            .header(RealIpHeader::XForwardedFor)  // real_ip_header
            .recursive(true),                     // real_ip_recursive on
    )
    .route(Method::GET, "/whoami", |ClientIp(ip): ClientIp| async move { ip.to_string() })
    .listen("0.0.0.0:8080");
```

所需 feature：`realip`。顺序很重要：`RealIp` 必须位于**限流/ACL/审计之外层**（先注册者在外层），
否则它们读到的仍是代理地址。已还原的请求会带 `trust_proxy = false`，后续不会再解析一遍头。

### R5 `add_header` / `expires`

```rust
let headers = Headers::new()
    .add("X-Frame-Options", "DENY")?
    .add_always("X-Request-Id", "$request_id")?
    .expires(Expiry::Access(Duration::from_secs(600)));

let app = App::new()
    .use_middleware(Arc::new(headers))
    .route(Method::GET, "/ok", || async { "ok" });
```

所需 feature：`headers`。默认状态码集合与 nginx 一致；错误响应只带 `always` 规则。
`Expires` 与 `Cache-Control` 成对写入；静态文件的缓存策略仍优先用 `CachePolicy`（§2.2）。

### R6 每 IP 并发限制 + 全局闸门

```rust
let app = App::new()
    .use_middleware(MaxConcurrency::new::<NoState>(2048))
    .use_middleware(LimitConn::per_ip::<NoState>(32))
    .route(Method::GET, "/slow", slow_handler);
```

所需 feature：`limit-conn`（`MaxConcurrency` 始终可用）。
被拒时默认 503 + `Retry-After: 1`；`with_status` 可改。计数是进程内的，多进程部署各自计数。

### R7 错误页

```rust
use xorevia::error_page::ErrorPages;

// 与 nginx 同一个形状：状态码 → 进程内路径。
// 目标页由路由/静态引擎服务，所以 /404.html 可以是静态文件，也可以是 handler。
let pages = ErrorPages::new()
    .on(StatusCode::NOT_FOUND, "/404.html")?
    .on_many(
        &[StatusCode::BAD_GATEWAY, StatusCode::SERVICE_UNAVAILABLE],
        "/50x.html",
    )?
    .fallback("/50x.html")?        // 其它 4xx/5xx 的统一页
    .recursive(false);             // recursive_error_pages off（默认）

let app = App::new()
    .serve_dir("/var/www/site", "/")   // /404.html、/50x.html 在这里
    .error_pages(pages);
```

所需 feature：`error-page`。语义按本项目口径收窄：

- 目标**只能是进程内路径**（`/404.html`），拒绝 `https://...`——跳到外站会泄漏出错 URL；
- 默认保留原状态码；只有 `on_with_status(404, 200, "/ok.html")` 才对应 nginx 的 `=200`；
- 错误页自己再失败时保留原始错误，绝不循环（`recursive(true)` 才允许再套一层）。

`rewrite` / `set` / `if` 已有等价物（feature `rewrite`）；`location` 的匹配也能通过 `Locations` + `App::locations` 接进派发链（路由兜底）。见 R7 与 §2.8。

### R8 访问日志（`log_format`）

```rust
use xorevia::access_log::{AccessLog, Format};

// combined 预设可直接用；也可以写任意模板（变量见 §2.5）
let format = Format::compile(
    r#"$time_iso8601 $remote_addr "$request" $status $body_bytes_sent $request_time ms"#,
)?;
let app = App::new()
    .use_middleware(AccessLog::file(format, "/var/log/xorevia/access.log")?.layer())
    .get("/hello", || async { "ok" });
```

所需 feature：`access-log`。`AccessLog::file` 对应 `access_log /path`，`AccessLog::stdout` 对应
容器里最常见的 stdout；独立版 TOML 用 `[log] access_log_format` / `access_log_path`。
写失败时该 sink 会**停用并计数**（`dropped()`），不会每次请求都重试一次失败的写；要恢复只能重建 `AccessLog`。

### R9 `auth_basic`

```rust
use xorevia::basic_auth::BasicAuth;

// htpasswd 支持明文 / `{SHA}`（htpasswd -s） / `$apr1$`（htpasswd -m）；
// `crypt(3)`（含 bcrypt）在加载期报错，不猜
let auth = BasicAuth::from_file("/etc/xorevia/htpasswd")?
    .realm("Restricted");

let app = App::new()
    .use_middleware(auth.layer())
    .get("/private", || async { "secret" });
```

所需 feature：`basic-auth`。未认证统一 401 + `WWW-Authenticate`，不区分"用户不存在"与
"口令错误"；比较是常量时间的。需要更复杂的认证（JWT / 会话）时写业务中间件。

### R10 `map` / `geo` 变量 + 日志/响应头

```rust
use xorevia::geo::{Geo, Key, Table};
use xorevia::headers::Headers;
use xorevia::access_log::{AccessLog, Format};

let geo = Geo::new()
    .define(
        "region",
        Table::new(Key::remote_addr(), "wan")
            .cidr("10.0.0.0/8", "lan")?
            .cidr("127.0.0.0/8", "loop"),
    )?
    .define(
        "tier",
        Table::new(Key::var("http_x_tenant")?, "free")
            .exact("acme", "pro"),
    )?;
let source = std::sync::Arc::new(geo);

let headers = Headers::new()
    .named(source.clone())                 // 必须在 add 之前
    .add_always("X-Region", "$region")?;

let format = Format::compile_with("$remote_addr $tier $region", source.as_ref())?;
let app = App::new()
    .use_middleware(Arc::new(headers))
    .use_middleware(AccessLog::stdout(format).with_source(source).layer());
```

所需 feature：`geo`（+ `headers` / `access-log` 取决于消费方）。键来源：`$remote_addr` 走
CIDR 最长前缀；其它变量走精确匹配。**没有正则键**，也没有变量嵌套展开。

### R11 按 `Host` 分发虚拟主机（`server_name`）

```rust
use xorevia::vhost::{Vhost, VhostTable};

let site_a: Arc<dyn Endpoint<NoState>> = Arc::new(
    Router::new().get("/", || async { "site a" }),
);
let default: Arc<dyn Endpoint<NoState>> = Arc::new(
    Router::new().get("/", || async { "default" }),
);

let table = VhostTable::new()
    .add(Vhost::new(&["a.example.com", "*.a.example.com"], site_a)?)?
    .add(Vhost::new(&["_"], default)?)?;   // 默认服务器

let app = App::new().vhosts(table);
```

所需 feature：`vhost`。匹配顺序：精确 → 一级通配（最长胜出）→ 顶级域通配 → 默认服务器；
没有默认服务器时不认识的 `Host` 返回 **421**。每个站点是独立路由表（`Router` 实现了
`Endpoint`）；TLS 证书仍要通过 `TlsConfig::add_sni` 单独登记，二者没有自动联动。

### R12 日志与指标

```rust
App::new()
    .use_middleware(
        TraceLog::builder()
            .slow_after(Duration::from_millis(500))
            .into_layer::<NoState>(),
    )
    .with_builtin_routes()   // /api/health /api/ready /api/info /api/_metrics
```

所需 feature：`trace`、`metrics`。`stub_status` 的等价物是 `/api/_metrics`；
Prometheus 抓取用 `?format=prometheus`。`TraceLog` 是"给人看的固定字段"；要 `log_format`
变量体系用 R8 的 `xorevia-accesslog`。

### R13 静态资源压缩与预压缩

```rust
let app = App::new()
    .use_middleware(Compression::builder()
        .min_size(1024)
        .quality(5)
        .into_layer::<NoState>())
    .serve_engine(
        ServeDir::new()
            .dir("/", "/var/www/site")
            .precompressed(true)                       // gzip_static
            .compress_threshold(1024, 5),              // 静态动态压缩
        "/",
    );
```

所需 feature：`compress`。未声明 `Accept-Encoding` 的客户端拿到原始字节；
压缩表示与原表示**不共用缓存条目**，压缩后的 ETag 弱化为 `W/`（05 §8）。

### R14 `gunzip` / `charset`：修正已经发出的表示

```rust
let app = App::new()
    // 上游可能直接回 gzip；客户端没声明 gzip 时替它解压
    .use_middleware(Gunzip::new().max_output(8 * 1024 * 1024).layer())
    // 只声明 UTF-8；不转换字节（重编码需要 Nginx 的 charset_map，本项目不做）
    .use_middleware(Charset::new("utf-8")?.layer())
    .route(Method::GET, "/", page);
```

所需 feature：`gunzip` / `charset`。`Gunzip` 只处理 `Body::Fixed`，文件/流式响应保持原样；
`Charset` 已有 `charset=` 时绝不覆盖。

### R15 `split_clients`：稳定的灰度分流

```rust
use xorevia::split_clients::SplitClients;

let table = SplitClients::new("variant", "${remote_addr}AAA")?
    .part(50.0, "a")?
    .part(50.0, "b")?
    .build()?;
let source = std::sync::Arc::new(table);

let headers = Headers::new()
    .named(source)
    .add_always("X-Variant", "$variant")?;
let app = App::new()
    .get("/", || async { "ok" })
    .use_middleware(Arc::new(headers));
```

所需 feature：`split-clients`（消费方还要 `headers` 或 `access-log`）。哈希口径是 nginx 的
MurmurHash2 + `% 10000`：同一个键永远落同一桶；总和不足 100% 的剩余比例得到空串。
它不是密码学哈希，不能用于签名/校验。

### R16 `sub_filter` / `addition`：改写已经生成的 HTML

```rust
let app = App::new()
    .get("/", page)
    .use_middleware(
        SubFilter::new()
            .replace("http://old.example", "https://new.example")?
            .once(false)                 // sub_filter_once off
            .layer(),
    )
    .use_middleware(
        Addition::new()
            .before(b"<header>brand</header>")
            .after(b"<footer>copyright</footer>")
            .layer(),
    );
```

所需 feature：`sub-filter` / `addition`。两者都只处理 `Body::Fixed` 的文本响应
（默认 `text/html`），文件/流式响应不会被整包读入内存；已有 `Content-Encoding`
的响应跳过。`addition` 的写入源是**字面字节**，不是 nginx 的子请求 location。

### R17 `mirror` / `auth_request`：旁路请求

```rust
use xorevia::auth_request::AuthRequest;
use xorevia::mirror::Mirror;
use xorevia::Endpoint;

let audit: Arc<dyn Endpoint<NoState>> = Arc::new(Router::new().any("/*rest", audit_handler));
let auth: Arc<dyn Endpoint<NoState>> = Arc::new(Router::new().any("/*rest", auth_handler));

let app = App::new()
    .get("/api/order", order)
    .use_middleware(Mirror::new(audit).layer())          // 主请求不被镜像阻塞
    .use_middleware(AuthRequest::new("/auth", auth).layer()); // 2xx 放行
```

所需 feature：`mirror` / `auth-request`。镜像副本的响应被完全丢弃；鉴权端点返回
401/403 时原样交给客户端（保留 `WWW-Authenticate`），其它非 2xx 视为鉴权服务故障
（500），绝不默认放行。

### R18 `empty_gif`

```rust
let app = App::new().get("/pixel.gif", xorevia::empty_gif::handler);
```

所需 feature：`empty-gif`。固定 43 字节 GIF89a，`image/gif`，无 `ETag`/`Last-Modified`，
埋点请求不会被 304 吞掉。

### R19 邮件代理（`mail {}` → `[mail]`）

nginx：

```nginx
mail {
    auth_http 127.0.0.1:9000/auth;
    auth_http_header X-Auth-Key "secret";
    timeout 60s;
    server_name mail.example.com;
    xclient on;

    server {
        listen 110;
        protocol pop3;
    }
    server {
        listen 25;
        protocol smtp;
        starttls only;
        ssl_certificate     /etc/xorevia/mail.pem;
        ssl_certificate_key /etc/xorevia/mail.key;
    }
}
```

独立版 `config.toml`（等价装配；需要 `--features mail-tls`）：

```toml
[mail]
auth_http = "http://127.0.0.1:9000/auth"
timeout = "60s"
server_name = "mail.example.com"
xclient = true

[mail.auth_http_headers]
X-Auth-Key = "secret"

[[mail.listeners]]
listen = "110"
protocol = "pop3"

[[mail.listeners]]
listen = "25"
protocol = "smtp"
starttls = "only"
cert = "/etc/xorevia/mail.pem"
key = "/etc/xorevia/mail.key"
```

要点：`auth_http` 必填且只支持 `http://`；上游地址由鉴权服务的
`Auth-Server`/`Auth-Port` 决定，**没有 `proxy_pass` 可配**；`listeners` 的
`listen` 裸端口按 `0.0.0.0:端口` 处理；改 `[mail]` 需要重启（SIGHUP 不重建邮件监听器）。
完整键表与启动期校验见 [08 §8](/reference/config-keys)。

### nginx `stream {}` → `[stream]`（四层 TCP/UDP）

nginx：

```nginx
stream {
    upstream backend {
        least_conn;
        server 10.0.0.11:9000 weight=3;
        server 10.0.0.12:9000 backup;
    }
    map $ssl_preread_server_name $target {
        hostnames;
        default backend;
        api.example.com api;
    }
    server { listen 0.0.0.0:12345; proxy_pass backend; proxy_timeout 10m; }
    server { listen 0.0.0.0:443;  ssl_preread on; proxy_pass $target; }
}
```

独立版 `config.toml`（需要 `--features stream`；TLS 终结再加 `stream-tls`）：

```toml
[stream]
[[stream.upstream]]
name = "backend"
algorithm = "least_conn"
[[stream.upstream.server]]
address = "10.0.0.11:9000"
weight = 3
[[stream.upstream.server]]
address = "10.0.0.12:9000"
backup = true
[[stream.upstream]]
name = "api"
[[stream.upstream.server]]
address = "10.0.0.13:9000"

[[stream.server]]
listen = "0.0.0.0:12345"
upstream = "backend"
proxy_timeout = "10m"

[[stream.server]]
listen = "0.0.0.0:443"
ssl_preread = true
upstream = "backend"
sni_default = "backend"
[[stream.server.sni_route]]
server_name = "api.example.com"
upstream = "api"
```

要点：`upstream` 字段写分组名，`proxy_pass` 写地址，**二选一**；`map` 的 `hostnames` 由
`sni_route` 一级通配表达（`*.example.com`）；SNI 路由必须开 `ssl_preread`，否则启动报错。
`limit_conn` 是"每 IP 在途连接"的简化映射（没有 zone 名）；`limit_req` 超出立即拒绝
（等价 `nodelay`）。UDP 用 `udp = true`，且不能同时开 `ssl_preread` / `proxy_protocol` / TLS。
改 `[stream]` 需要重启（SIGHUP 不重建四层监听器，reload 检测到差异会保留旧配置）。
完整键表、默认值与缺口见 [08 §8](/reference/config-keys)。

---

## 4. 模块化与裁剪：选哪一个包 / 开哪些 feature

| 目标 | 依赖 | 额外 feature |
|------|------|-------------|
| 只要内核（自带路由/中间件链，无静态、无 TLS） | `xorevia-lite`（`default-features = false` 的 `xorevia`） | 按需 |
| 标准站点（静态、压缩、CORS、限流、TLS、WS/SSE） | `xorevia-standard` | 默认已含 12 项 |
| 再加熔断、multipart、ACL、反代、响应头、realip、limit_conn | `xorevia-full` | 默认已含全部能力 |
| 精确裁剪 | `xorevia` + `default-features = false` | 逐项列 feature |
| 两个发行版（standalone / embed，2026-11-11 合并）+ 面板组件包 `xorevia-panel` | 业务层 `xorevia-app-shared` | 三份 feature 表（app-shared + 两发行版）**逐字一致**；新模块默认不进 `default`，按需打开 |

新增能力对应的 feature（门面与三个预设包同名转发）：

| 能力 | feature | 附带 |
|------|---------|------|
| `allow/deny` + 路径/头部规则 | `access` / `access-path` | `access-path` 隐含 `access` |
| 运行期封禁 | `access-dynamic` | 隐含 `access` |
| 反向代理 | `proxy` | `https` 上游加 `proxy-tls-upstream` |
| `add_header` / `expires` | `headers` | — |
| `set_real_ip_from` 家族 | `realip` | 依赖 `xorevia-acl` 的 CIDR 解析 |
| `limit_conn` | `limit-conn` | 住在 `xorevia-guard` |
| 多区间 Range | `range` | 与单区间同一个 feature |
| `error_page` | `error-page` | 目标限进程内路径 |
| `map` / `geo` | `geo` | 消费方还要开 `headers` / `access-log` |
| `log_format` / `access_log` | `access-log` | — |
| `server_name` 虚拟主机 | `vhost` | 支持正则 `~` `~*`（无捕获变量） |
| `auth_basic` | `basic-auth` | 明文 / `{SHA}` / `$apr1$` / bcrypt / `$1$` / `$5$` / `$6$` |
| `gunzip` | `gunzip` | 只解 `Body::Fixed` |
| `charset` | `charset` | 只声明、不重编码 |
| `split_clients` | `split-clients` | 消费方还要 `headers` / `access-log` |
| `empty_gif` | `empty-gif` | — |
| `add_before/after_body` | `addition` | 字面字节，非子请求 |
| `sub_filter` | `sub-filter` | 只处理 Fixed 文本 |
| `mirror` | `mirror` | 只复制 Fixed 报体 |
| `auth_request` | `auth-request` | 端点由调用方提供 |
| 四层 TCP/UDP 代理 | `stream` | TLS 终结再加 `stream-tls` |

验证组合（全部要求 0 error 0 warning）：

```powershell
cargo check -p xorevia --no-default-features --features access-path,access-dynamic --tests
cargo check -p xorevia --no-default-features --features proxy --tests
cargo check -p xorevia --no-default-features --features proxy-tls-upstream --tests
cargo check -p xorevia --no-default-features --features headers,realip,limit-conn --tests
cargo check -p xorevia --no-default-features --features geo,error-page,access-log,vhost,basic-auth --tests
cargo check -p xorevia --features full --tests --benches
cargo test --workspace
cargo test --workspace --all-features
```

独立发行版的 TOML（`src/apps/app-atlas`）覆盖 `ServerConfig` / `Runtime` / `TlsConfig` /
`AssemblyConfig` 的既有旋钮，以及本批新增的 `[error_page]` / `[geo]` / `[auth_basic]` /
`[log] access_log_format`。**ACL / 反代 / 响应头 / realip / limit_conn / vhost 仍没有 TOML 节**，
需要时在 `app-shared` 的装配函数里代码化挂载（或给 `AssemblyConfig` 扩字段后再接 TOML，
参见 [08 §8](/reference/config-keys) 的诚实性要求）。不要给不存在的键编造 TOML 开关。

---

## 5. 缺口表与明确不做

以下能力在 nginx 有、Xorevia 没有**宿主实现**，迁移时必须换设计或接受行为差异。
完整清单与理由见 14 §4/§5；这里只列迁移中最常撞到的：

| nginx 能力 | 状态 | 迁移建议 |
|------------|------|----------|
| `proxy_cache` / `fastcgi_cache` | ⚠️ 部分 | `ProxyCache` 提供进程内 GET 缓存 + 磁盘持久化（原子 rename / FNV 分桶 / `max_size` / `inactive` / 重启复用）+ `proxy_cache_purge`；仍缺跨进程 `keys_zone` 共享内存与 `fastcgi_cache` / `uwsgi_cache` / `scgi_cache` 全族 |
| `rewrite` / `if` / `set` | ✅ | `Rewrite`（feature `rewrite`）；错误页见 R7 |
| `userid` | ✅ | `UserId::new("uid")?.layer()`；JWT/Session 仍属业务层 |
| 命名 location | ✅ | `@name` + `InternalRedirect` 内部重定向栈已实现（`Locations::resolve_named`；`error_page`、`try_files` 末项、`rewrite ... last` 均已贯通，上限 10 跳）；外部直连命名 location 一律 404，与 nginx 同语义 |
| WebSocket 反代 | ✅ 已支持（`Upgrade` 双向隧道） | 与 nginx `proxy_http_version 1.1` + `proxy_set_header Upgrade/Connection` 等价，无需额外配置 |
| CONNECT 隧道（任意 TCP） | ❌ 不支持 | 代理只在**路由前缀**上生效，而 `CONNECT` 用的是 authority-form URI（`host:port`），匹配不到任何前缀，会按普通路由 404；要透传 TCP 请直连后端 |
| 流式/文件式请求体反代 | ✅（带口径） | 流式（转 chunked）与文件请求体已增量上行，分帧声明唯一（CL 与 TE 绝不并存）；口径：**客户端入口**在连接层已整体缓冲成 `Fixed`，外部效果等价 nginx `proxy_request_buffering on`（大上传仍不能边收边转） |
| `ssi` / `dav` | ⚠️ 部分 | `Ssi` 支持 `include virtual/file` / `echo` / `set` / **`config errmsg/timefmt` / `block`** / `if/elif/else` 与 `ssi_types`/`ssi_value_length`/`ssi_silent_errors`，缺 `printenv` 与子请求（include 只读文件）；`Dav` 支持受限文件方法但无 LOCK/UNLOCK 与递归目录 COPY |
| `least_conn` / `ip_hash` / `hash` / `sticky` / `consistent` | ✅ | 三种选择算法 + 会话亲和（`StickyCookie`）+ 一致性哈希（`hash_consistent`）都有；`hash` 与 ketama 落点均按 nginx 参考值钉住；`max_conns` 饱和时跳过上游 |
| HTTPS 上游的公共根证书 | ⚠️ 需自带 | `UpstreamTls::from_root_pem`；仓内不内置 `webpki-roots` |
| 热更新（`reload` / `USR2`） | ✅ | 单进程 `reload`/SIGHUP + `-s reload` 全平台可用（`ReloadHub`，失败保留旧应用）；**USR2+WINCH 二进制热升级已落地**（Unix `run_master`：`pid.oldbin` + 起新 master + 旧 worker 优雅排空；WINCH 停 worker 等 HUP 拉回，nginx 同语义；Windows 无 fork 语义 → 不适用，走控制通道）。仍缺：`worker_cpu_affinity`、`accept_mutex`、按连接类别分级排空 |
| HTTP/2 / HTTP/3 | ✅ / ⚠️ | h2 已接线：feature `http2`（默认开），ALPN `Http11AndH2` 或 h2c，运行时 `ServerConfig::http2`；h3 已接线：feature `http3`（默认关），运行时 `ServerConfig::with_http3` 在 TLS 端点同端口开 UDP 并下发 `Alt-Svc`；仍缺 0-RTT / 连接迁移 / Retry（13 §A） |
| `stream` 模块 | ✅ 部分 | `xorevia-stream`（`stream` / `stream-tls` feature）+ 独立版 `[stream]` 提供 TCP/UDP 代理、四种均衡、PROXY protocol、`ssl_preread` + SNI、TLS 终结、限连限速、stream 日志；缺口（跨进程 zone、主动健康检查、mTLS）见 14 §4 |
| `mail` 模块 | ✅ 部分 | `xorevia-mail`（`mail` / `mail-tls` feature）提供 POP3/IMAP/SMTP 代理、`auth_http`、STARTTLS；缺口见 14 §4 |

### 5.1 第十四批（2026-11-10）差距清单同步

下表同步第十四批落地/判定后与本表相关的能力状态；逐条落点与边界见 14 §6.19，配置键见 [08 §8](/reference/config-keys)。完整清单仍以 14 §4/§5 为准。

| nginx 能力 | 第十四批状态 | 迁移建议 / 依据 |
|---|---|---|
| `image_filter` / `image_filter_buffer` / `image_filter_jpeg_quality` | ✅ 已实现（feature `image-filter`）：`xorevia-image-filter`，`[static]` 三键 + `nginx.conf` 同名指令 | 依赖红线 2026-11-07 已由用户放行纯 Rust `image 0.25`；从"缺失"移除。`sharpen`/`transparency` 等无旋钮参数启动期报错带行号 |
| `slice` / `slice_start_arg`（切片级缓存） | ✅ 已实现：`xorevia-proxy-cache` + `xorevia-middleware`，`[[proxy.route]] slice`/`slice_start_arg` | 逐片键 `base+"\\0slice=s-e"`、最多 16 片、全命中 206 + `Content-Range`；多段/后缀 Range 与 `If-Range` 透传、切片只存内存不落盘 |
| mp4 `start>0` 秒级裁剪 | ✅ 已实现：`xorevia-static::media::mp4(req, rep)` | `start=0` 仍走 faststart；分片 MP4 / `cmov` / 多 `mdat` / `elst` / 表越界回退整文件（nginx `NGX_DECLINED`）；旧"只 faststart"缺口撤销 |
| per-vhost TLS 独立端点 | ✅ 已接线：`Server::with_tls_for` + `App::tls_for`；`[[tls.sni]]` 增 `listen`/`protocols`/`ciphers`/`tls13_ciphersuites`/`session_cache`/`session_timeout` | **同端口按 SNI 切 TLS 参数不适用**（rustls `ServerConfig` 握手前选定）→ 等价路径"每 vhost 独立 `listen`"；同一 `listen` 上冲突参数启动期报错 |
| 进程模型（`pid` / `worker_processes` / `-s`） | ✅ 基础已实现 + **USR2+WINCH 已落地**：`xorevia-rt::process`，`-s stop / quit / reload / reopen`、全平台 `ReloadHub`、`-s reopen` 重开 accesslog、`fast_stop`、Unix `run_master` 起 N worker，SIGUSR2 → `pid.oldbin` + 起新 master + 旧 worker 限时排空，SIGWINCH → 只停 worker 等 HUP 拉回 | **Windows 无 master/worker：不适用**（无 fork 语义，`run_master` 返回 `Unsupported`）→ 单进程多线程 + 控制通道；仍缺 `worker_cpu_affinity`、`accept_mutex`、按连接类别分级排空；USR2 路径暂无自动化测试 |
| `xslt` / `perl` / `njs` | ⛔ **不适用（有依据）** | libxslt / libperl / V8 / QuickJS 都违背"零 unsafe + 禁第三方脚本引擎"；等价路径：离线预生成，或 Rust `Endpoint` / `sub_filter` / SSI / `if`+`rewrite`+`map` |

---

## 6. 迁移后的自检清单

1. **线缆行为**：`curl -I` 对比 HEAD/GET 的 `Content-Length`、`Content-Encoding`、`ETag`；
   不要用 `curl -X HEAD`（会等报体）。
2. **错误码**：`allow/deny` 被拒是 403 JSON；代理连不上是 502、超时是 504、全摘除是 503；
   未实现是 501——如果看到 200 或 500，先查装配顺序。
3. **keep-alive**：达到 `max_keepalive_requests` 时最后一条响应带 `Connection: close`，客户端要重连。
4. **压缩表示隔离**：先带 `Accept-Encoding: gzip` 暖缓存，再不带该头请求，必须拿到原始字节。
5. **多区间 Range**：`Range: bytes=0-9,100-109` 必须回 `multipart/byteranges`（chunked），
   且**不带**顶层 `Content-Range` / `Content-Length`。
6. **真实 IP**：从不可信直连地址伪造 `X-Forwarded-For`，`/whoami` 与限流键都不得改变。
7. **限制器边界**：`LimitConn` 限制的是在途请求，不是 TCP 连接数；SSE/WS 的长流不算并发。
8. **feature 裁剪**：按 §4 的组合逐条 `cargo check`，确认没把能力"打开却无宿主实现"。

---

## 7. 为什么不是"逐指令翻译器"

Xorevia 的代码 API 没有配置解析器，也不打算有：配置即代码，类型错误在编译期暴露，装配结果可单测。
独立版另有**可选** `nginx-conf` feature 把 nginx 配置语法翻译成同一份 `StandaloneConfig`，
但翻译结果仍是代码化装配，不是逐指令解释器。代价是：

- `reload` 已落地为**单进程 SIGHUP**（`xorevia-rt::reload`；失败保留旧应用），监听/连接层/TLS acceptor 仍启动期冻结；
- `location` 的正则/`^~`/最长前缀匹配有（`Locations` + `App::locations`，路由兜底），命名 location 用 `Locations::named` / `resolve_named`（只供内部重定向），`rewrite` 链的 `last` 经 `PreDispatch` 重新匹配（上限 10）；独立版 nginx.conf 翻译层支持任意层级嵌套 location（嵌套正则在扁平表架构下启动期报错）；
- 变量与指令覆盖的是常用子集，未覆盖的会**启动期报错或显式 501**，不会静默成功。

这也是本项目的诚实性纪律：能做的用真实代码做，不能做的登记在 14 与
13，不留下"看起来能配、实际没行为"的开关。

> **§7 补记 · 第十四批（2026-11-10）差距清单同步**：本批把 `image_filter`（依赖红线 2026-11-07 放行纯 Rust `image 0.25`）从"缺失"移到"已实现"；`slice`/`slice_start_arg`、mp4 `start>0` 秒级裁剪、per-vhost TLS 独立端点、进程模型基础（`pid`/`worker_processes`/`-s`/全平台 `ReloadHub`）均已落地；`xslt`/`perl`/`njs` 判定为**不适用（有依据）**（libxslt / libperl / V8 / QuickJS 违背零 unsafe + 禁第三方脚本引擎）。逐条状态、迁移建议与依据见 §5.1 同步表，落点与边界见 14 §6.19。
