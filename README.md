# Xorevia

Website: <https://xorevia.cool>

A high-performance Rust web framework with a **hand-rolled HTTP/1.1 kernel**. One business assembly
ships as **two distributions** (merged 2026-11-11): the **default standalone single binary** (starts like
nginx; pure API by default — a `config.toml` with `[static] enabled = true` turns the same binary into
the former web-managed form hosting the Next.js panel + `/api` + `/api/panel`), and the embeddable
library where the host owns the runtime.

- **Zero third-party HTTP dependencies in the protocol layer**: no `hyper` / `axum` / `httparse` / `http`;
  message parsing and serialization live in `src/crates/xorevia-core/src/http/`.
- **No config files**: listen address, thread counts, timeouts, rate-limit thresholds and middleware order
  all live in `src/apps/app-shared/src/lib.rs` — changing code is changing configuration.
- **Physical isolation of feature code**: one Cargo feature per capability; `default-features = false`
  trims down to the minimal kernel (`parser / router / handler / server / middleware`) — code and
  dependency trees disappear together when off.
- **Zero `unsafe`**: crate-level `unsafe_code = "forbid"` — including TLS, protocol upgrades, the
  hand-written serde Deserializer, and the panel's system collection (Windows uses a resident PowerShell
  subprocess instead of Win32 FFI).

## Architecture

```
browser ── TCP/TLS ──> tokio multi-thread runtime (thread names xorevia-*)
                       └─ accept loop ─ per-connection task
                            ├─ hand-rolled HTTP/1.1 incremental parser (zero-copy Bytes slicing)
                            ├─ middleware onion chain (trace / cors / rate limit / compression / concurrency gate / timeout)
                            ├─ segment prefix-tree routes: /api/panel/* → ops panel (system/monitor/sites/files)
                            │                           /api/*       → business Handler + Extractor
                            │                           /*           → static engine (src/frontend/web/, Next static export + SPA fallback)
                            ├─ protocol upgrades: WebSocket handshake takes the socket / SSE streams
                            └─ encoder: keep-alive · chunked · Content-Length · Range · graceful shutdown
```

The two distributions share the single `app-shared` assembly (add an endpoint once, both get it):

| Distribution | Artifact | Shape |
|--------|------|------|
| `app-atlas` ★ **default** (merged) | `xorevia` | single binary: pure API by default; `[static]` / `[panel]` config switches host the frontend + ops panel |
| `app-lyra` (embeddable) | library | linked into a host program; no bin / no runtime / no signal handling |

The embeddable distribution can also bake the frontend into the binary: enable `embed-frontend`
(default off) and call `xorevia_app_lyra::embedded_app_with_addr()` (or `embedded_app()`). Its build
script turns `src/frontend/web/` into a compile-time `include_bytes!` table, so the resulting
single binary serves the SPA with **no external `web/` directory** — with the same caching,
compression, conditional requests, Range and path-safety semantics as the disk-backed engine.
`XOREVIA_EMBED_WEB_DIR` overrides the source directory at build time.

## Up and running in 30 seconds

```powershell
cd xorevia/src                 # ★ the Cargo workspace root (the repo root holds agent/ + docs/ + src/)
cargo run                   # default distribution = xorevia (pure API, 127.0.0.1:8080)
```

`/api/health` answers immediately and `/api/info` describes the running build; every unmatched path is a
404 JSON (no SPA shell). The atlas binary optionally reads a nginx-style TOML (`config.toml`, or
`--config <path>`; `--check` to validate only), covering listen endpoints, workers, backlog, every
timeout, keepalive, TLS/SNI/mTLS, rate limiting, compression, static hosting and the panel switch; the
full table is in [docs/08 §8](docs/content/reference/config-keys.md).

The merged single binary serves the frontend when configured: put `[static] enabled = true` in
`config.toml`, then open <http://127.0.0.1:8080/> for the Next.js-exported
management panel (dashboard / monitor curves / site management / file management views), with
`/api/health`, `/api/users`, `/api/panel/system/overview`, SSE and WebSocket behind it. The ops panel
itself is the component package `src/crates/xorevia-panel` (facade feature `panel`; on by default in the
distributions, mounted explicitly in `build_with`).

Minimal framework usage (all the business side needs):

```rust
use xorevia::prelude::*;
use xorevia::middleware::trace::TraceLog;

async fn health() -> Json<serde_json::Value> {
    Json(serde_json::json!({ "status": "ok" }))
}

fn main() {
    Runtime::new().worker_threads(8).run(async {
        App::new()
            .get("/api/health", health)
            .serve_dir("web", "/")          // feature static-engine
            .listen_str("127.0.0.1:8080").unwrap()
            .run()
            .await
            .unwrap();
    });
}
```

## Choosing a package: Lite / Standard / Full

The framework is cut into 55 component/capability crates (incl. `xorevia-panel`, the ops panel extracted
from the app assembly on 2026-11-11), plus the facade, three **feature-preset packages**, and
the capability packages (**59 crate dirs under `src/crates/`, 62 workspace members**). `xorevia-h2` is wired through
`http2` (in `default`); `xorevia-h3` is wired through `http3` (default off; runtime still needs
`ServerConfig::with_http3` + a TLS endpoint, which then serves UDP on the same port and emits `Alt-Svc`);
`xorevia-mail` / `xorevia-stream` are wired through `mail` / `stream`. `xorevia-acl` / `xorevia-proxy` / `xorevia-headers` / `xorevia-realip` / `xorevia-vars` /
`xorevia-geo` / `xorevia-errors` / `xorevia-accesslog` / `xorevia-vhost` / `xorevia-basic-auth` / `xorevia-gunzip` /
`xorevia-charset` / `xorevia-split-clients` / `xorevia-browser` / `xorevia-secure-link` / `xorevia-gateway` / `xorevia-userid` / `xorevia-ssi` / `xorevia-proxy-cache` / `xorevia-geoip` / `xorevia-dav` / `xorevia-rewrite` / `xorevia-referer` / `xorevia-location` are wired through facade features and covered by `nginx_e2e` (`xorevia-regex` is always compiled and backs rewrite / server_name / map / location). This layering maps onto nginx's four tiers of
compilation units (core / standard modules / `--with-*` optional modules / dynamic module packages) —
the item-by-item comparison is in [14 §2](agent/14-Nginx功能对齐.md). For daily development,
depend on exactly one package:

| What you want | Dependency | What's inside |
|--------|------|-----------|
| Minimal kernel (own frontend, API only) | `xorevia-lite` | protocol kernel + runtime + router + handlers + middleware chain (incl. concurrency gate/timeout/security headers/panic) |
| Production common (this repo's demo tier) | `xorevia-standard` | Lite + static engine + compression + CORS + rate limiting + trace + metrics + WebSocket + SSE + TLS |
| Everything in one line | `xorevia-full` | Standard + circuit breaker + multipart + ACL (`access-path`/`access-dynamic`) + reverse proxy (`proxy` + `proxy-tls-upstream`) + `add_header`/`expires` + real IP + keyed `limit_conn` + geo/map + error_page + access_log + vhost + basic_auth + gunzip + charset + split_clients + browser + secure_link + SCGI/uWSGI/FastCGI/memcached + userid + SSI + proxy cache + GeoIP + DAV + empty_gif + addition + sub_filter + mirror + auth_request + referer + rewrite + location |

### Installing from crates.io

All 54 framework crates under `src/crates/` are publishable (`xorevia-core` up through the three presets); the
four business crates (`app`, `app-shared`, `app-atlas`, `app-lyra`) are `publish = false` — they are
runnable applications, not reusable libraries.

```toml
# Cargo.toml — pick one preset and you're done
[dependencies]
xorevia-standard = "0.1"
tokio = { version = "1", features = ["rt-multi-thread", "macros"] }
```

```rust
use xorevia::prelude::*;   // same path regardless of which preset you depend on
```

A single capability can be taken standalone (e.g. `xorevia-compress` for offline compression, `xorevia-router`
for just the segment tree). Release order, per-crate metadata and the exact `cargo package` /
`cargo publish` sequence are documented in [09 §8.1](docs/content/reference/build-deploy.md).

### Calling a Xorevia server from other languages

Four official client SDKs live under `src/clients/` (pure clients — no framework code embedded, zero runtime
dependencies each):

| Language | Package | Runtime requirement |
|---|---|---|
| JavaScript / TypeScript | `xorevia-client` (npm) | built-in `fetch` — Node ≥ 18, browsers, Deno, Bun |
| Python | `xorevia-client` (PyPI) | standard library only — Python ≥ 3.10 |
| Go | `xorevia.cool/clients/go` (module) | standard library only — Go ≥ 1.21 |
| C++ | header-only (CMake) | C++17, no libcurl/Boost — hand-written JSON + HTTP/1.1 (no TLS) |

```ts
// Node / TypeScript
const xorevia = new XoreviaClient();                 // http://127.0.0.1:8080
const page = await xorevia.users.list({ page: 1, limit: 20 });
await xorevia.users.create({ name: "Ada", email: "ada@example.com" });
```

```python
# Python
from xorevia_client import XoreviaClient

xorevia = XoreviaClient()
page = xorevia.users.list(page=1, limit=20)
xorevia.users.create(name="Ada", email="ada@example.com")
```

```go
// Go
c := xorevia.NewClient("")                  // http://127.0.0.1:8080
page, _ := c.Users.List(ctx, xorevia.ListUsersQuery{Page: 1, Limit: 20})
c.Users.Create(ctx, xorevia.CreateUser{Name: "Ada", Email: "ada@example.com"})
```

```cpp
// C++17
#include <xorevia/client.hpp>
xorevia::Client c;                          // http://127.0.0.1:8080
auto page = c.list_users({1, 20, ""});
auto user = c.create_user({"Ada", "ada@example.com", ""});
```

All four unwrap the business envelope `{ok, data}` and surface a typed error carrying the server's
status, error slug and message. The shared wire contract — including the two *different* envelopes —
is in [`src/clients/CONTRACT.md`](src/clients/CONTRACT.md); the design rationale and the not-yet-built gaps
(native bindings, SSE/WebSocket clients) are in [16](agent/16-客户端SDK.md).

All three are just `pub use xorevia::*` — paths are identical (`xorevia_lite::prelude::*` has the same shape as
`xorevia::prelude::*`), so switching packages requires no code changes. For a single capability you can also
depend on a component crate directly (e.g. use `xorevia-compress` alone for offline compression).

> The fourth tier maps to capability packages. `xorevia-acl` (allow/deny + path/header rules + dynamic
> lists), `xorevia-proxy` (reverse proxy), `xorevia-headers` (`add_header`/`expires`), `xorevia-realip`
> (trusted-proxy client IP) and the `limit-conn` gate are **wired through facade features** and have
> end-to-end tests, so installing them changes client-visible behavior exactly as documented.
> `xorevia-h2` (HTTP/2) is wired via `http2` (in `default`); `xorevia-h3` (HTTP/3 + QUIC) is wired via
> `http3` (default off). `GET /api/info` reports each capability package's `wired` (derived from its
> own feature) with a reason via `extensions[]`; `features[]` lists only what is
> genuinely in effect.

Dependency direction is strictly one-way; component crates must not form cycles:

```text
xorevia-lite / xorevia-standard / xorevia-full     ← feature presets (only pub use xorevia::*)
        └── xorevia (facade: App assembly + prelude + feature forwarding + e2e + bench)
             ├── xorevia-static ──┐          static engine (optional dep on xorevia-compress under feature `compress`)
             ├── xorevia-ws ──────┤          RFC 6455 + Hub
             ├── xorevia-rt ──────┼── xorevia-tls / xorevia-sse / xorevia-multipart
             ├── xorevia-router ──┼── xorevia-handler
             ├── xorevia-trace / -compress / -cors / -ratelimit / -guard / -secure / -breaker
             ├── xorevia-headers / xorevia-realip / xorevia-acl / xorevia-proxy   (wired through facade features)
             │        └── xorevia-middleware (onion-chain core)
             └── xorevia-telemetry ──┐
                    └── xorevia-core (http + error + util + context; no feature switches at all)

xorevia-h2 / xorevia-h3 —— protocol-stack packages wired through `xorevia-rt`: h2 via `http2` (in `default`,
   ALPN `Http11AndH2` or h2c), h3 via `http3` (default off; same-port UDP + `Alt-Svc` at runtime).
   Remaining protocol gaps are registered item by item in [14 §4/§6](agent/14-Nginx功能对齐.md).
```

## Directory layout

```text
xorevia/                          # repo root: agent/ + docs/ + logs/ + src/ (all code + the Cargo workspace)
├── AGENTS.md README.md HANDOVER.md
├── agent/                # implementation volumes 01…16 + 18 & progress notes (README §2 is the task routing table for all 17; 14 = nginx alignment matrix; 15 = panel/distributions/frontend)
├── docs/                 # usage docs only: 08 config reference / 09 build & deploy / 17 nginx migration guide
├── src/Cargo.toml Cargo.lock  # ★ the Cargo workspace root is src/; run every cargo command there
│   members = ["crates/*", "apps/app-shared", "apps/app-atlas", "apps/app-lyra"]; workspace.lints + workspace.dependencies
├── src/crates/
│   ├── xorevia-core/         # http/ (parser·encoder·headers·body·uri·request·response·status·method) + error + util + context
│   ├── xorevia-telemetry/    # logging + lock-free metrics (cumulative histogram, Prometheus text)
│   ├── xorevia-middleware/   # onion-chain core: Middleware / Next / Endpoint / middleware_fn!
│   │   ├── xorevia-trace/ xorevia-compress/ xorevia-cors/ xorevia-ratelimit/
│   │   └── xorevia-guard/ xorevia-secure/ xorevia-breaker/
│   ├── xorevia-router/ xorevia-handler/ xorevia-multipart/ xorevia-tls/ xorevia-sse/
│   ├── xorevia-rt/           # runtime / accept / connection loop / keep-alive / BoxedIo / Shutdown / ServerConfig (socket2 is a required dep: backlog applies on every bind path)
│   ├── xorevia-ws/ xorevia-static/
│   ├── xorevia-h2/           # HTTP/2 framing + HPACK + stream state machine; wired via `http2` (in default) → xorevia-rt dispatch
│   ├── xorevia-h3/           # HTTP/3 + QUIC transport (TLS 1.3 via rustls QUIC API); wired via `http3` (default off) → xorevia-rt same-port UDP + Alt-Svc
│   ├── xorevia-proxy/        # reverse proxy (pool / smooth weighted RR / probes / streaming); facade feature `proxy`, optional `tls-upstream`
│   ├── xorevia-mail/         # POP3 / IMAP / SMTP proxy; facade features `mail` / `mail-tls`
│   ├── xorevia-stream/       # L4 TCP/UDP proxy + upstream balance + proxy_protocol + ssl_preread; `stream` / `stream-tls`
│   ├── xorevia-acl/          # IP/CIDR + path + header rules + dynamic lists; facade features `access*`
│   ├── xorevia-headers/      # add_header / add_header always / expires (nginx status filter + variable subset); facade feature `headers`
│   ├── xorevia-realip/       # trusted-CIDR client-IP restoration (X-Real-IP / X-Forwarded-For, recursive); facade feature `realip`
│   ├── xorevia-panel/        # ops panel /api/panel/** (system/monitor/sites/files + loopback guard); facade feature `panel`
│   ├── xorevia-mcp/          # AI MCP server (Streamable HTTP, zero-SDK self-built); facade feature `mcp`
│   ├── xorevia/              # ★ facade: App + prelude + feature forwarding + tests/ (6 e2e files) + benches/
│   └── xorevia-lite/ xorevia-standard/ xorevia-full/
├── src/apps/
│   ├── app-shared/        # ★ shared assembly layer: routes/middleware/state/models (the only copy of business code; the panel lives in xorevia-panel)
│   ├── app-atlas/    # ★ default distribution (bin xorevia; merged with the former web-managed app on 2026-11-11; api_e2e and bench tools live here)
│   └── app-lyra/         # embeddable distribution (library; the host owns the runtime)
├── src/frontend/
│   ├── web-src/xorevia-web/  # frontend source (Next.js 16 static export; npm run build → out/ → node src/frontend/sync-web.mjs)
│   └── web/               # frontend build-artifact landing dir (served by Xorevia's static engine)
├── src/clients/               # official client SDKs: node/ python/ go/ cpp/ (not cargo members)
├── src/test/                  # interop harnesses (interop = HTTP/1.1+TLS, interop-h3 = QUIC/HTTP-3 vs aioquic); standalone cargo workspaces
└── logs/                      # verification logs consolidated per origin subdir; gitignored
```

Scale (2026-11-13, disk-wide incl. untracked work): **62 workspace members** (59 framework crates +
3 business crates); framework 216 `.rs`, business 28 `.rs` (the ops panel is component crate
`xorevia-panel` since 2026-11-11). The
git-tracked subset is 246 `.rs`; frontend source ~1 530 lines of TypeScript.
`xorevia-h2` (78) / `xorevia-h3` (114) carry their own in-crate unit tests; h2 is wired via `http2` (in
`default`), h3 via `http3` (default off). These unit tests are not counted as external capabilities;
wired capability packages additionally have `nginx_e2e` cases.

## Routing & port conventions

| Prefix | Owner | Notes |
|------|------|------|
| `/api/panel/**` | ops panel | system/monitor/sites/files management (comparable to 1Panel/aaPanel); **loopback-only** (non-loopback peers get 403 since 2026-10-21, see [`agent/13` C-29](agent/13-已知缺陷与边界.md)) |
| `/api/**` | backend | assembled in `src/apps/app-shared/src/api/mod.rs`; framework built-ins `/api/health`, `/api/ready`, `/api/info`, `/api/_metrics` |
| `/**` | frontend | static-engine fallback; unmatched paths fall back to `index.html` per SPA policy (the atlas distribution mounts no static engine — every miss is a 404 JSON) |

When frontend and backend share a domain, `.exclude_prefix("/api")` is mandatory: an unmatched API path
returns **404 JSON**, never swallowed into a 200 SPA shell.

Default listen `127.0.0.1:8080` (the constant `xorevia_app_shared::LISTEN_ADDR`, shared by all three
distributions). One process can `.listen()` plaintext + `.listen_tls()` HTTPS simultaneously.

The service identity is also **defined in one place**: the third parameter of
`build(state, static_mode, service_name)` decides both the `Server:` response header
(`xorevia-server/0.1.0`) and the `service` field of `/api/info`; the thread-name prefix aligns via
`Runtime::new().thread_prefix(..)` (all three read the same value in the demo). Setting `server_header`
to `None` suppresses the `Server:` header entirely — renaming never sneaks it back on.

## Adding an endpoint: three steps

1. Write an `async fn` in `src/apps/app-shared/src/routes/user.rs`; parameters are extractors:

   ```rust
   pub async fn get_one(Path(id): Path<u64>, State(st): State<AppState>)
       -> Result<Json<ApiResult<User>>> {
       Ok(Json(ApiResult::done(st.users.get(id)?)))
   }
   ```

2. Register one line in `src/apps/app-shared/src/api/mod.rs`: `.get("/user/{id}", user::get_one)`.

3. Done. No framework code changes; `Err(AppError)` is uniformly turned into `{status, error, message}` JSON by the framework.

Not-yet-designed endpoints can be stubbed first, returning **501 + a hint**, so the frontend can integrate immediately:

```rust
pub async fn batch_import() -> Result<Json<ApiResult<u64>>> {
    Err(AppError::not_implemented("POST /api/users/batch 待实现：批量导入用户"))
}
// or use the framework's stub handler directly:
// .post("/users/batch", xorevia::stub("POST /api/users/batch 待实现"))
```

### Extractors

| Extractor | Purpose | Failure behavior |
|--------|------|----------|
| `State<S>` | shared state (`AppState`, `Arc` inside) | — |
| `Query<T>` | query string → struct (hand-written serde Deserializer) | 400 + readable reason |
| `Path<T>` | `{id}` / `:id` captured segment → `T` | 400 |
| `Json<T>` | body → `T` (guarded by `max_body_bytes`) | 400 / 413 |
| `UrlForm<T>` | `application/x-www-form-urlencoded` | 400 |
| `Payload` | raw body `Bytes` | 413 |
| `Multipart` (feature `multipart`) | text and file fields of `multipart/form-data` (owned, order-preserving) | 400 (missing/illegal boundary), 413 (over limit, handler never called) |
| `HeaderPairs` / `Cookies` | headers / cookies | — |
| `RequestId` / `RemoteAddr` / `ClientIp` | trace ID / peer address / real IP | — |
| `RawRequest` | the whole `Request` (last in the parameter list) | — |

The three-parameter `Handler<S, Args, Res>` design (`Args` is the extractor-tuple type) avoids the
coherence conflicts of blanket impls; `async fn` registers directly, 0–8 parameters all work, and no
`async-trait` is needed.

## Configuration as code

`src/apps/app-shared/src/lib.rs::build_with()` is the layered assembly, gated segment by segment by `cfg` (both distributions call it, differing only in `StaticMode` and the service name; the panel is mounted from `src/crates/xorevia-panel` under feature `panel`):

```rust
App::with_state(state)
    .configure(|c| {
        c.max_body_bytes = 2 * 1024 * 1024;
        c.max_connections = 50_000;
        c.read_timeout = Duration::from_secs(30);
        c.keepalive_idle = Duration::from_secs(65);   // no longer clamped by read_timeout
        c.max_keepalive_requests = 1000;              // default; the last response at the cap carries Connection: close
        c.shutdown_timeout = Duration::from_secs(10);
        c.trust_proxy = false;      // enable only behind a trusted reverse proxy
    })
    .use_middleware(CatchPanic::new())          // outermost
    .use_middleware(TraceLog::builder().slow_after(Duration::from_millis(500)).into_layer())
    .use_middleware(Compression::builder().min_size(1024).quality(5).into_layer())
    .use_middleware(MaxConcurrency::new::<AppState>(2048))
    .use_middleware(TimeoutLayer::new::<AppState>(Duration::from_secs(15)))
    .use_middleware(Cors::builder().origin(AllowOrigin::Any).max_age(600).into_layer())
    .use_middleware(RateLimit::per_ip::<AppState>(120, 40))
    .use_middleware(middleware::AdminGuard::new())   // business-defined
    .mount("/api", api::router())
    .with_builtin_routes()
    .serve_engine(ServeDir::new().dir("/", web_dir()).exclude_prefix("/api")
        .spa_mode(SpaMode::Index).memory_cache(32 * 1024 * 1024).precompressed(true), "/")
```

**First registered sits outermost.** `App::shutdown()` returns a `Shutdown` handle for triggering graceful shutdown manually (used by integration tests and embedded deployments).

### Two ways to write custom middleware

```rust
// 1) Response-only: a closure suffices
xorevia::middleware::map_response("process-time", |resp: &mut Response| {
    resp.headers_mut().append("x-powered-by", "xorevia-server");
})

// 2) Needs short-circuiting or logic across next: write an async fn, then hand it to the macro.
//    Prefix checks use the DECODED path: the router matches decoded, so a raw-path check
//    would let /api/%61dmin/** through unchecked.
pub async fn guard<S: Clone + Send + Sync + 'static>(req: Request, next: Next<'_, S>) -> Response {
    let decoded = req.uri().decoded_path();
    let is_admin = decoded == "/api/admin" || decoded.starts_with("/api/admin/");
    if is_admin && !authorized(&req) {
        return AppError::Forbidden("需要管理员令牌".into()).into_response();
    }
    next.run(req).await
}
xorevia::middleware_fn!(AdminGuard, guard);
```

## Frontend static resources (`src/frontend/web/`)

The frontend source lives in `src/frontend/web-src/xorevia-web/` (Next.js 16 static export + Tailwind v4 + shadcn); after `npm run build` produces `out/`, it is **copied by hand** into `src/frontend/web/` (artifacts only are committed). Build outputs from any other framework dropped into `src/frontend/web/` work too. The framework provides:

| Capability | Behavior |
|------|------|
| Path safety | rejects `..`, NUL, `:`, hidden files and `node_modules`/`target`-style prefixes segment by segment; verifies via `canonicalize` that the result stays inside the root; `%2e%2e` encoded traversal is blocked too |
| Method policy | static resources accept only `GET/HEAD/OPTIONS`: `POST /index.html`, `PUT /any-spa-path` all get **405 + `Allow: GET, HEAD, OPTIONS`**; `OPTIONS` (incl. `OPTIONS *`) returns 204 + Allow without touching disk |
| Index & SPA | `/` → `index.html`; directories 301 to trailing slash; `SpaMode::{NotFound, Index, File("next.html")}`; **missing resources with an extension are a plain 404**, never an HTML shell |
| MIME | hand-built 114-entry extension table (js/mjs/wasm/svg/woff2/map/…), text types get `charset=utf-8` automatically; `override_mime(ext, mime)` overrides |
| Caching | `ETag` (size+mtime weak fingerprint) + `Last-Modified` → conditional 304; `If-Match`/`If-Unmodified-Since` → 412; `If-Range` guards Range (only **strong** ETags allow strict `If-Match`/`If-Range` matching) |
| Cache policy | hash-named artifacts (`app.a1b2c3.js`, Vite's `name.hash.ext`) → `public,max-age=31536000,immutable`; HTML → `no-cache`; others `max-age=3600` |
| Compression | prefers `.br`/`.gz` precompressed variants sitting next to the artifact (`ServeDir::precompressed`, a **runtime** switch, on by default, br first); otherwise negotiates **dynamic compression** by `q` value for compressible types — this path only compiles in under feature `compress` (the facade forwards it into `xorevia-static`); small files and already-compressed types are skipped; `Vary: Accept-Encoding` idempotent, never duplicated |
| Range | single/suffix/open-ended `206` + `Content-Range`, invalid ranges `416`, `Accept-Ranges: bytes`, multi-range `multipart/byteranges` (cap via `max_ranges(n)`, default 16; over the cap → plain `200`) |
| Memory cache | hand-built LRU (byte-budget eviction, invalidated on mtime change), `preload_all()` warms it, `cache_stats()` reports hit rate. **Keys carry an encoding suffix**: identity / gzip / br each occupy their own entry, so warming gzip can never hand compressed bytes to a request without `Accept-Encoding` |
| Misc | `HEAD` headers are exactly `GET`'s (incl. post-compression `Content-Length`); `dir_listing(bool)` defaults to off, and when on it lists **the requested directory** (subdirectories are no longer always 404), entry names are HTML-escaped, and the generated page **carries no validator headers** (never served stale via 304) |

> Without `Accept-Encoding` there is **no compression** (`identity`): clients like curl and health probes
> get the original bytes, consistent with precompressed-variant selection. Bytes rewritten on the fly
> (compression output) always get their `ETag` weakened to `W/` — a strong ETag promises "byte-identical",
> and modified bytes can no longer carry it.

## Realtime capabilities

```rust
// SSE: bounded-queue backpressure + heartbeat; the stream closes when the producer finishes
.get("/api/events", xorevia::sse::sse_from(16, |tx: SseSender| async move {
    for i in 0..30 {
        if !tx.send(&SseEvent::named("tick", format!("{{\"seq\":{i}}}"))).await { break; }
        tokio::time::sleep(Duration::from_millis(500)).await;
    }
}))

// WebSocket: after a successful handshake the socket belongs to the handler
async fn echo(ws: WebSocket, State(_st): State<AppState>) -> Response {
    let mut conn = ws.accept().await.unwrap();
    while let Some(Message::Text(t)) = conn.next_message().await.unwrap() {
        if conn.send_text(format!("echo: {t}")).await.is_err() { break; }
    }
    let mut resp = Response::ok();
    resp.extensions_mut().insert(xorevia::SocketHandoff);   // tell the connection loop not to write anymore
    resp
}
```

RFC6455 frame codec is hand-built (vectorized mask unmasking, 16/64-bit lengths, fragment reassembly, automatic ping/pong replies, close-code validation); `Hub` provides broadcast-room fanout with lagged-disconnect cleanup.

## TLS / HTTPS

```rust
let app = app
    .tls(xorevia::TlsConfig::from_files("certs/fullchain.pem", "certs/privkey.pem")?)
    .listen_tls(("0.0.0.0", 8443).into());
```

`rustls` + `tokio-rustls`. ALPN **defaults to `http/1.1` only** (`Alpn::Http11`); opting into
`Alpn::Http11AndH2` (or `Alpn::H2`) advertises h2 and hands negotiated-h2 connections to `xorevia-h2`,
which needs the `http2` feature (in `default`) plus `ServerConfig::http2` on the runtime side.
The preconditions and TLS knobs are in [08 §5.0](docs/content/reference/config-keys.md).
SNI multi-cert (`SniResolver`) and mTLS (`WebPkiClientVerifier`) are supported and **can be stacked**:
the verifier installed by `with_client_ca()` used to be dropped when the SNI branch rebuilt the config
with `with_no_client_auth()` (client-cert verification silently off); now `into_acceptor` has exactly one
verifier decision point, `server_config()`. Plaintext→HTTPS redirects use
`middleware::redirect_https::RedirectHttps` (feature `tls`).
**There is currently no switch and no implementation for certificate hot reload** (`tls-reload` was a
zero-implementation fake switch, deleted; building it requires first changing `ServerConfig` from the
`Arc::new` freeze to an atomically swappable form, see [14 §6.3](agent/14-Nginx功能对齐.md)).
Certificates must be PEM chains decodable to DER (self-built `xorevia_core::util::pem`); TLS 1.0/1.1 are structurally
unsupported (rustls).

## Feature trimming

The facade `[features]` now holds **62 capability features** + `default` (13 items) + `full`
(= default + `circuit-breaker` / `multipart` / `access*` / `proxy` / `grpc` / `mail-*` / `stream` /
`headers` / `rewrite` / `realip` / `limit-conn` / the nginx-module family / `referer` / `location`;
the verbatim list lives in `src/crates/xorevia/Cargo.toml`). Every item has a host implementation and is
client-observable when enabled — four fake names `hot-reload` / `tls-reload` / `precompress` /
`minimal` stay deleted (rationale in [14 §6.1](agent/14-Nginx功能对齐.md)); `gzip` /
`brotli-algo` were **reintroduced for real** as per-codec compile-time trims and no longer belong
to that list:

| feature | Capability | Third-party deps |
|---------|------|-----------|
| — (kernel, no switch) | parser / encoder / router / handler / connection loop / middleware chain / telemetry logging | tokio, bytes, memchr, serde, serde_json, **socket2** (required dep of `xorevia-rt`: `backlog` must genuinely apply on every bind path; std can't) |
| `static-engine` | `src/frontend/web/` hosting + path safety + SPA + `try_files` candidate chain + `random_index` + MIME | — |
| `cache-control` | ETag/304/412 + `Cache-Control` policies (a real gate inside `xorevia-static`) | — |
| `range` | 206/416 + `Accept-Ranges` (a real gate inside `xorevia-static`) | — |
| `compress` | gzip / deflate / brotli: dynamic-compression middleware **+ forwarded into the static engine** (`xorevia-static?/compress`) | flate2, brotli |
| `rate-limit` / `circuit-breaker` | sharded token bucket + 429/Retry-After, breaker state machine (the latter only in `full`) | — |
| `cors` / `trace` / `metrics` | CORS, request ID + access log, in-process metrics (`metrics` falls back to same-name stubs when off) | — |
| `reuseport` | `SO_REUSEPORT` multi-accept sockets: **Unix only**; `listeners > 1` with the feature off or on non-Unix **errors at startup** instead of silently binding one | — (socket2 already required) |
| `ws` / `sse` | WebSocket / Server-Sent Events | sha1, base64 / — |
| `tls` | HTTPS (SNI / mTLS / advertises only `http/1.1`); **no longer implicitly enables `reuseport`** | rustls, tokio-rustls |
| `multipart` | `multipart/form-data` extractor (not default) | multer |
| `access` | ACL middleware: IP/CIDR + header rules, mounted per prefix via `App::use_middleware_at` | — |
| `access-path` | `access` + path rules (`xorevia-acl/path-rules`) | — |
| `access-dynamic` | `access` + runtime ban list (`xorevia-acl/dynamic-list`) | serde_json (already) |
| `proxy` | `App::proxy(prefix, Proxy)`: upstream pool, smooth weighted RR / `least_conn` / key hash (`ip_hash`), passive failures, active prober, streamed downstream, `proxy_next_upstream`, `proxy_http_version 1.0/1.1`, `proxy_redirect` / `proxy_cookie_*`, **WebSocket (`Upgrade`) 101 tunnel**, **streaming/file request-body upload** (chunked, `proxy_request_buffering off`), **consistent hashing** (`hash $key consistent`, ketama — landing points match nginx key-for-key) | — |
| `proxy-tls-upstream` | `proxy` + verified `https` upstreams (`xorevia-proxy/tls-upstream`); no trust root → 501 before dialing, never plaintext downgrade | rustls trio |
| `headers` | `add_header` / `add_header always` / `expires` with nginx status filtering and a variable subset | — |
| `realip` | trusted-CIDR client-IP restoration from `X-Real-IP` / `X-Forwarded-For` (`recursive` supported) | — |
| `limit-conn` | keyed in-flight request gate (`LimitConn`, IP/header/path key); released on drop | — |
| `geo` | `geo` / `map` lookup tables (`xorevia-geo`): CIDR longest-prefix + exact keys, named variables consumable by headers / access log | — |
| `error-page` | `error_page`: status → in-process page via `App::error_pages` (status kept, recursion off by default) | — |
| `access-log` | `log_format` / `access_log`: arbitrary template, stdout/file sink, dead-sink after first write failure | — |
| `vhost` | `server_name` / virtual hosts: exact + wildcard + TLD-wildcard + default server, `App::vhosts` | — |
| `basic-auth` | `auth_basic`: htpasswd plain / `{SHA}`, constant-time compare, single 401 | — (self-built SHA-1/base64) |
| `gunzip` | response decompression when the client did not declare that coding (gzip / br / deflate; fixed bodies; ETag removed, Vary added) | flate2, brotli |
| `charset` | append `charset=` to text `Content-Type` (declaration only, never re-encodes) | — |
| `split-clients` | stable percentage bucketing via MurmurHash2 + 0.01% granularity (`split_clients`) | — |
| `browser` | UA classification variables `$modern_browser` / `$ancient_browser` / `$msie` (`browser`) | — |
| `secure-link` | signed expiring URLs: HMAC-SHA256 + base64url, 403/410; explicit legacy nginx-MD5 compatibility | — |
| `scgi` | SCGI gateway middleware; fixed request bodies, HTTP response framing, CGI env hardening | — |
| `uwsgi` | uWSGI gateway middleware; same body/response limits and CGI env hardening | — |
| `fastcgi` | FastCGI record gateway middleware; CGI response headers, END_REQUEST status, stdout limit | — |
| `userid` | persistent random client-ID cookie; `$uid_got` / `$uid_set` request variables | getrandom |
| `memcached` | memcached GET gateway with `$memcached_key`, HIT/MISS, key and response limits | — |
| `ssi` | SSI `include virtual` / `echo var` safe subset with escaping and root confinement | — |
| `empty-gif` | 43-byte transparent GIF handler with no validators (`empty_gif`) | — |
| `addition` | literal bytes before/after Fixed text bodies (`add_before_body` / `add_after_body`) | — |
| `sub-filter` | case-insensitive fixed-string replacement in Fixed text bodies (`sub_filter`) | — |
| `mirror` | asynchronous request copy to another endpoint; response discarded (`mirror`) | — |
| `auth-request` | subrequest gate: 2xx allow, 401/403 passthrough, else 500 (`auth_request`) | — |
| `referer` | `valid_referers` safe subset: `none` / `blocked` / exact / `*.host` / `host.*`, `$invalid_referer`, 403 by default | — |

Precompressed variants are not a compile-time dimension: sending the on-disk `.br`/`.gz` as-is needs no
encoder and is controlled by the runtime switch `ServeDir::precompressed(bool)` (on by default).
The trimming mechanism is always `default-features = false` (Cargo features can only add, never remove —
which is why an empty alias like `minimal` did nothing).

```powershell
cargo check -p xorevia --no-default-features                 # minimal kernel
cargo check -p xorevia --no-default-features --features ws   # a single capability
cargo check -p xorevia --features full                       # everything (incl. optional)
cargo check -p xorevia-app --no-default-features               # the business skeleton degrades to a pure kernel
```

Trimming applies on the business side too: every assembly segment in `src/apps/app-shared/src/lib.rs` carries its
own `#[cfg(feature = ...)]`, so disabling a feature removes the assembly code with it — nothing to delete by hand.

## Built-in observability endpoints

| Endpoint | Purpose |
|------|------|
| `GET /api/health` | liveness probe: status, uptime, active connections, in-flight requests, cumulative served count |
| `GET /api/ready` | readiness probe: returns **503** while draining, for LB traffic removal |
| `GET /api/info` | self-description: `service` / `framework` / `server{}` (incl. `max_keepalive_requests`, `sockets_per_endpoint`, timeouts & limits) / `middlewares[]` / `routes[]` / `features[]` / **`extensions[]`** |
| `GET /api/_metrics` | metrics: `requests{}` (incl. `connections.active/rejected`, `by_class`, `error_rate`), `latency_ms{avg,p50,p95,p99}`, **`histogram{metric,unit,count,sum_us,buckets[{le,cumulative}]}`**, `bytes{}`, `static{served,from_memory,not_modified}`, `rate_limited`, `upgrades`, `uptime_ms`; `?format=prometheus` or `Accept: text/plain` yields the text exposition |
| `GET /api/routes` (business side) | registered-route snapshot (pattern + methods), sourced from the framework's router — can't drift from reality |

Two honesty conventions: `features[]` lists only capabilities that are **client-observable when enabled**
(non-Unix platforms don't advertise `reuseport`; zero-implementation names like `hot-reload`/`tls-reload`
simply don't exist); the two capability crates still **not wired into the facade** are honestly marked
via `extensions[]` — `{"crate":"xorevia-h2","capability":"HTTP/2 framing + HPACK","wired":false,"reason":"…"}`
— exactly two entries (h2 / h3), so nobody reading the endpoint has to guess "is HTTP/2 actually usable".
The Prometheus text side
guarantees **every family has `# HELP` + `# TYPE` (on the family base name) placed before its samples**;
the latency family is a compliant cumulative histogram: `le` monotonically non-decreasing, ending with
`{le="+Inf"}`, plus `_count` / `_sum` — `histogram_quantile()` and `rate()` work directly; JSON and text
share the same source and conversion.

## Tests & benchmarks

```powershell
cargo test --workspace                        # must be all green with zero warnings: per-crate units + facade e2e + full-stack + doc tests
cargo test --workspace --all-features         # same gate with every optional capability compiled in (`*reload` went with the fake switches); exact pass counts vary with the feature set — read them from the run instead of hard-coding them here
cargo test -p xorevia-core                       # kernel crate (132 unit tests, incl. `stats` + `proxy_protocol`); unit tests live with the implementation
cargo test -p xorevia-static                     # 82 (85 with `--all-features`): qvalue precompressed variants / cache keys / dir listing formats + sorting / validator weakening / multi-range / `max_ranges`
cargo test -p xorevia-rt                         # 29: read_window / may_keep_alive / bind backlog
cargo test -p xorevia-telemetry                  # 7 (22 with `metrics`): histogram accumulation & exact Prometheus text + `stub_status`
cargo test -p xorevia-tls                        # 9: incl. real mTLS handshakes (SNI × client_ca stacked)
cargo test -p xorevia-h2                         # 78: HTTP/2 framing + HPACK + stream state machine (wired via `http2`)
cargo test -p xorevia-h3                         # 114: QUIC transport + TLS 1.3 + QPACK + HTTP/3 framing (wired via `http3`, default off)
cargo test -p xorevia-proxy                      # 145 (153 with `--all-features`): reverse proxy + upstream selection (round-robin / least_conn / hash / consistent hash / sticky) + header visibility
cargo test -p xorevia-acl                        # 33: allow/deny lists, path/header rules, dynamic lists
cargo test -p xorevia-headers                    # 9: add_header / always / expires / named vars / variable injection guards
cargo test -p xorevia-vars                       # 14: builtins / headers / query args / geo-map named refs / time formatting
cargo test -p xorevia-geo                        # 13: CIDR longest prefix / map keys / regex map keys / named registry
cargo test -p xorevia-errors                     # 8: status rules / endpoint dispatch / recursion guard
cargo test -p xorevia-accesslog                  # 3: format compile / file sink / named vars
cargo test -p xorevia-vhost                      # 14: server_name forms (incl. regex) / Host dispatch / default
cargo test -p xorevia-basic-auth                 # 35: htpasswd parse / {SHA} / $apr1$ / bcrypt / $1$ / $5$ / $6$ / constant-time verify / 401
cargo test -p xorevia-gunzip                     # 8: client without gzip gets decoded body; corrupt/oversize keeps original
cargo test -p xorevia-charset                    # 6: text Content-Type gets charset; existing/binary/nobody untouched
cargo test -p xorevia-split-clients              # 6: MurmurHash2 buckets, stable key, percentages, remainder empty
cargo test -p xorevia-browser                    # 4: modern/ancient thresholds, five UA families, construction-time validation
cargo test -p xorevia-secure-link                # 10: SHA-256/HMAC vectors, prefix scope, secret redaction, expiry, legacy MD5 opt-in
cargo test -p xorevia-referer                    # 10: none/blocked/exact/*.host/host.*/regex names + $invalid_referer
cargo test -p xorevia-rewrite                    # 22: return / set / break / regex rewrite / if blocks
cargo test -p xorevia-location                   # 10: nginx location priority (= / longest prefix / ^~ / regex)
cargo test -p xorevia-regex                      # 15: zero-dependency regex engine (rewrite / server_name / map / location)
cargo test -p xorevia-ssi                        # 9: include / echo / set / nested if-elif-else / ssi_types / value_length / silent_errors
cargo test -p xorevia-empty-gif                  # 3: 43-byte GIF89a, image/gif, no validators
cargo test -p xorevia-addition                   # 4: before/after, text/html default, encoded/bodiless skipped
cargo test -p xorevia-sub-filter                 # 5: case-insensitive once, once(false), types, byte-safe
cargo test -p xorevia-mirror                     # 3: async copy, original response untouched, Upgrade skipped
cargo test -p xorevia-auth-request               # 2: 2xx allow, 401 passthrough
cargo test -p xorevia-realip                     # 10: trusted-CIDR client-IP restoration
cargo test -p xorevia-guard --features limit-conn   # 19: concurrency gate / timeout / body limit / keyed limit_conn
cargo test -p xorevia --test server_e2e --test static_e2e --test ws_e2e --test sse_e2e --test tls_e2e   # 29 + 17 + 6 + 1 + 5 = 58 real TCP/TLS e2e cases (+1 doc-test; 32 with workspace feature unification)
cargo test -p xorevia --test nginx_e2e --features full   # 47: ACL / proxy / headers / real IP / limit_conn / rate-limit / error_page / vhost / access-log / basic-auth / geo / gunzip / charset / split-clients / browser / secure-link / SCGI / uWSGI / FastCGI / memcached / userid / SSI / proxy-cache / GeoIP / DAV / rewrite / location over raw sockets
cargo test -p xorevia-app-shared                 # business unit tests (20): CRUD/validation (the panel attack surface moved to xorevia-panel)
cargo test -p xorevia-panel                      # 29: panel attack surface (validate_abs / Site::validate / cpu_percent / loopback guard)
cargo test -p xorevia-app-atlas             # 45 config units + api_e2e 12 full-stack (16 with multipart; +3 proxy_e2e with proxy,grpc; 2 panel_trimmed_e2e without panel)
cargo bench -p xorevia --bench http_kernel       # kernel benchmark (±25% cross-run variance)
```

Integration tests use a **test-written minimal HTTP client** (bare `TcpStream`, parsing
keep-alive / chunked / WebSocket frames on its own) and never reuse framework code, avoiding
self-verification. Coverage: keep-alive and pipelining, bare-LF rejection, `Content-Length` +
`Transfer-Encoding` smuggling protection, conflicting CL, 431/414/413/405/404/100-continue, chunked
streaming, graceful shutdown, `keepalive_idle` no longer clamped by `read_timeout`, the last response
carrying `Connection: close` at `max_keepalive_requests` (pipelined requests count toward the quota
too), SPA/`exclude_prefix`/traversal protection/static method policy/HEAD==GET lengths/compression and
`Vary`/built-in observability self-description (`features[]` must contain no fake switches,
`extensions[]` must list each `wired: false` with a reason, `server.max_keepalive_requests` must be
visible), CORS/AdminGuard; static e2e adds 14 more: after warming gzip, a request without
`Accept-Encoding` must get the identity bytes (cache keys isolated per encoding), br and gzip
representations keyed separately, below-threshold not compressed, subdirectory listings list the
requested directory, directories without index and with listing off 404 without leaking, listing-path
traversal cannot escape the mount root, HEAD==GET, and multi-range requests reassemble byte-exact via `multipart/byteranges` (no top-level `Content-Range`, chunked); SSE event-line format and heartbeat; WebSocket 101
upgrade (RFC `Sec-WebSocket-Accept` verified), masked-frame echo, ping→pong, fragment reassembly,
close handshake in pairs, non-upgrade requests 400; HTTPS with a real handshake (freshly signed certs)
+ ALPN negotiating only `http/1.1` + plaintext on the TLS port unanswered + SNI name mismatch rejected
+ client certs still enforced when SNI is configured; `multipart` field and file bytes round-trip
byte-exact, missing boundary → 400, over limit → 413 with the handler never called.

Kernel benchmarks (`bench` profile = release + fat LTO, measured single-threaded on this machine,
**re-run 2026-10-18**). **Variance across machines or system states can reach ±25%**, so only ratios
between two cases within the same run support conclusions:

| Case | ns/op | Mops/s |
|------|-------|--------|
| `scan_head` (locating CRLFCRLF, 480B head) | 99.3 | 10.07 (≈4.8 GB/s) |
| `build_request` (zero-copy full parse, 12 headers) | 1652.2 | 0.61 |
| `build_request + plan_body` (incl. body planning) | 1840.4 | 0.54 |
| `Uri::decoded_path` (percent decoding) | 129.7 | 7.71 |
| `Uri::query_pairs` (key-value iteration) | 196.3 | 5.10 |
| `Query` extractor full path (parse + aggregate + deserialize) | 1152.1 | 0.87 |
| **`HeaderMap`: 12 known-header reads (slot index)** | **31.2** | 32.02 |
| **`HeaderMap`: 12 custom-name reads (linear control)** | **409.8** | 2.44 |
| `HeaderMap`: 10 known-header writes + reads | 3055.7 | 0.33 |
| `encoder::build_head` (status line + headers) | 209.8 | 4.77 |
| `encoder::prepare` (framework decisions + header fixes) | 438.1 | 2.28 |
| `Uri::path_and_query` (redirect string assembly) | 270.3 | 3.70 |
| `mime_db::content_type_for` | 199.5 | 5.01 |
| `mime_db::looks_hashed` (hash-name detection) | 74.5 | 13.42 |
| `push_u64` / `push_hex_lower` | 18.2 / 12.4 | 54.9 / 80.7 |

Known-header lookups (`Content-Length`/`Accept-Encoding`/`Origin`…) go through the `HeaderMap::first`
slot index, **2.6 ns per hit**; custom names still require a linear scan (34.2 ns per hit) — the
**13.1×** ratio within the same run is the payoff of this index, and it doesn't grow with table length
(O(1) vs O(n)).

### End-to-end throughput measurements

The tools are two repo-shipped examples (bare `TcpStream`, zero new deps): `bench_server` provides a
minimal assembly **without rate limiting** (otherwise `RateLimit::per_ip(120, 40)` turns the load test
into 429s — you'd be measuring the threshold, not the ceiling), and `loadgen` drives concurrency and
percentile statistics.

```powershell
cd xorevia/src
cargo build --release -p xorevia-app-atlas --examples
./target/release/examples/bench_server.exe --addr 127.0.0.1:8081              # minimal assembly
./target/release/examples/bench_server.exe --addr 127.0.0.1:8082 --governed   # plus trace + compression
./target/release/examples/loadgen.exe --url http://127.0.0.1:8081/json -c 64 -d 10 --warmup 2
./target/release/examples/loadgen.exe --url http://127.0.0.1:8082/text -c 64 -d 10 --header "Accept-Encoding: gzip"
./target/release/examples/loadgen.exe --url http://127.0.0.1:8081/      -c 64 -d 10 --header "Accept-Encoding: gzip"   # static dynamic compression
```

`loadgen` supports `--header` (repeatable), `--rps` rate limiting and `--no-keepalive` (new connection
per request, to exercise the accept path). Without `--header` it sends only `Accept: */*` and
**declares no `Accept-Encoding`** → responses are identity — which is exactly why you measure twice.

Measured (Windows localhost, 127.0.0.1, keep-alive reuse, 2 s warmup + 10 s timed, **full table
re-measured 2026-10-18**):

| Scenario | Conns | RPS | p50 | p99 | Downstream |
|------|---------:|----:|----:|----:|-----:|
| `/json` minimal assembly | 1 | 11 727 | 77 µs | 145 µs | 0.70 MiB/s |
| `/json` minimal assembly | 64 | 43 111 | 1.29 ms | 4.9 ms | 2.59 MiB/s |
| `/json` minimal assembly | 256 | 39 977 | 5.9 ms | 16.9 ms | 2.40 MiB/s (slightly below 64) |
| `/json` governed chain (trace+compression, no `Accept-Encoding`) | 64 | 40 234 | 1.39 ms | 4.9 ms | 2.42 MiB/s |
| `/json` governed chain + `Accept-Encoding: gzip` | 64 | 40 714 | 1.38 ms | 4.9 ms | 2.45 MiB/s (63 B < `min_size` → not compressed) |
| `/text` 32 KiB minimal assembly (no compression middleware) | 64 | 27 634 | 2.10 ms | 6.2 ms | 949.7 MiB/s |
| `/text` 32 KiB minimal assembly + `Accept-Encoding: gzip` | 64 | 27 190 | 2.12 ms | 6.5 ms | 934.4 MiB/s (**still not compressed**, see below) |
| `/text` 32 KiB governed chain (identity) | 64 | 26 088 | 2.23 ms | 6.7 ms | 896.6 MiB/s |
| `/text` 32 KiB governed chain + `Accept-Encoding: gzip` | 64 | 15 549 | 3.96 ms | 10.4 ms | 1.76 MiB/s (compressed) |
| `/` (`index.html` 3 287 B, static engine, identity) | 64 | 5 286 | 12.1 ms | 26.4 ms | 16.57 MiB/s |
| `/` (same) + `Accept-Encoding: gzip` (**dynamic compression in effect**) | 64 | 5 133 | 12.2 ms | 26.6 ms | 7.59 MiB/s (1 552 B per request) |
| `/assets/app.a1b2c3.js` (static engine, identity) | 64 | 4 515 | 14.2 ms | 29.6 ms | 12.22 MiB/s |
| `/assets/app.a1b2c3.js` + `Accept-Encoding: gzip` | 64 | 4 421 | 14.2 ms | 30.5 ms | 5.65 MiB/s (1 339 B per request) |
| demo full-stack `/api/health`, rate-limited to 40 rps | 4 | 37 | 329 µs | 693 µs | all 200 |
| demo full-stack `/api/health` saturated | 32 | 26 632 | 1.04 ms | 4.0 ms | `200×400 + 429×265 919` |

> All numbers in the table come from **one session** (`bench_server` 8081 minimal / 8082 `--governed`
> + `xorevia-server` 8080 full-stack). The old 2026-10-16 numbers (`/json` ~27k, `/text` ~19k, gzip ~10.7k,
> static ~4.3k) are invalidated by this round's **behavior changes**: static dynamic compression used to
> be dead code, and `max_keepalive_requests` (default 1000) makes long load tests cycle connections.
> Cross-run variance is ±25% anyway, and behavior changed — so the whole table had to be re-measured;
> don't compare this round against the previous one item by item.

Conclusions you can read straight off the table:

- **The governed chain is nearly free**: small JSON 43 111 → 40 234 (−6.7%), 32 KiB text 27 634 → 26 088 (−5.6%) — within noise.
- **Declaring `Accept-Encoding` ≠ getting compressed**: under the minimal assembly (no `Compression` mounted), gzip and identity are nearly identical in throughput and downstream volume — compression has exactly two sources: the `Compression` middleware (subject to the `min_size` threshold) and the static engine itself.
- **Compressing dynamic endpoints costs CPU**: 32 KiB text 26 088 → 15 549 (≈ −40%), trading 896.6 MiB/s for 1.76 MiB/s on the wire.
- **Static-resource dynamic compression is nearly free** (behavior that only became real this round): 5 286 → 5 133 rps (−2.9%) while the wire drops from 16.57 MiB/s to 7.59 MiB/s (−54%). The reason: compression results are **keyed per encoding** in the memory cache — only the first miss pays the encoding cost; later hits serve the cached gzip bytes.
- **Static paths remain syscall-bound**, nearly an order of magnitude slower than pure in-memory responses (~5.3k vs ~43k): 2 `canonicalize` calls (symlink-escape protection) + 1 `metadata` fingerprint + precompressed-variant probing per request, unavoidable even when the content is already in the memory cache (optimization candidates in [13 §H](agent/13-已知缺陷与边界.md)).
- **Rate limiting works as designed**: when the demo full-stack is saturated, the 120-bucket + 40/s refill shows up entirely as 429s; within the steady 40 rps it's pure 200s with p99 < 1 ms.
- **The keep-alive quota is real behavior**: 1 000 requests per connection by default (`ServerConfig::max_keepalive_requests`); at the cap the last response carries `Connection: close`. 43k rps × 64 connections means a reconnect every ~2.3 s — this run measured 457 reconnects in 10 s with **0 errors**. `loadgen` recognizes `Connection: close` per protocol, reconnects silently and counts it separately — treating it as a failure would inject one "connection error + 20 ms backoff" per 1 000 requests, making published throughput numbers perpetually low and irreproducible.

Observation points: in `/api/_metrics`, `requests.connections.active`, `requests.active` (in-flight) and `latency_ms.p99` move with load; when static resources hit the memory cache, `static.from_memory` should equal `static.served`.

## Deployment checklist

- **Real client IP behind a reverse proxy**: the preferred form is the `realip` feature — `RealIp::new().trust("10.0.0.0/8").header(...)` rewrites the peer identity only when the direct socket peer is inside an explicit CIDR (with `recursive` for multi-hop chains). The older coarse knob `c.trust_proxy = true` still exists and takes the left-most `X-Forwarded-For`; both default off — never trust a client-forgeable header without an allowlist.
- **Graceful shutdown**: `Ctrl+C` / `SIGTERM` / `app.shutdown().trigger()` moves `Running → Draining → Closed`; accept stops, `/api/ready` flips to 503, in-flight requests are polled within `shutdown_timeout`, then `abort_all` with leftovers logged. The log prints "drained N in-flight requests".
- **Capacity protection**: `max_connections` (reject + count when exceeded), `MaxConcurrency` (fast 503 via semaphore), `max_body_bytes` (413), `max_head_bytes`/`max_headers`/`max_line_bytes` (431), `max_uri_bytes` (414; a *syntactically illegal* URI with NUL/control characters is 400), read/write and keep-alive idle timeouts, `max_keepalive_requests` (default 1000; the last response at the cap carries `Connection: close` and the client just reconnects per protocol). After a protocol-error response is written, the socket's leftover bytes are **drained within bounds before closing** (dual time/byte caps) so the peer doesn't lose the just-written 4xx to an RST.
- **The idle timeout is a true idle timeout**: `keepalive_idle` used to be clamped by `min(keepalive_idle, read_timeout)` (the default 65 s lived only 30 s); there are now two read windows — waiting for the **next request's first byte** looks only at `keepalive_idle`, while a half-received request falls back to `read_timeout` with a 408. Behind an LB with a 60 s idle timeout, configure `keepalive_idle` below it.
- **Multi-core scaling**: `Runtime::worker_threads(n)` (default `available_parallelism`), `event_interval` (ready tasks processed per event-loop turn; larger saves syscalls, smaller lowers latency), `max_blocking_threads`.
- **Linux**: under `SO_REUSEPORT` (feature `reuseport`), `c.listeners = n` starts n accept loops per endpoint (independent listeners), eliminating cross-thread wakeups; **`listeners > 1` with the feature off (or off Unix) fails at startup with a readable reason** instead of silently binding one. `c.backlog` applies on every bind path via `socket2`. In the systemd unit, `KillSignal=SIGTERM` + `TimeoutStopSec` slightly above `shutdown_timeout`.
- **Windows**: no `SO_REUSEPORT` — a single accept loop + multiple workers (`listeners` must stay 1); `backlog` still applies; `Ctrl+C` triggers the same draining flow; `/api/info`'s `features[]` won't advertise `reuseport` on non-Unix.
- **No reload**: `ServerConfig` is frozen with `Arc::new` at startup — changing configuration means recompile and restart; zero-implementation switches like `hot-reload` / `tls-reload` are deleted, and the prerequisite refactor list for real hot reload is in [14 §6.3](agent/14-Nginx功能对齐.md).
- **Build**: `cargo build --release` (`lto = "fat"`, `codegen-units = 1`, `panic = "unwind"` to preserve `CatchPanic`'s task-level isolation).

## Design trade-offs & known limitations

- **h2 / h3 are wired (2026-11-08/09)**: h2 ships in `default` (feature `http2`; ALPN `Http11AndH2` or h2c; runtime `ServerConfig::http2`), h3 is opt-in (feature `http3`; `ServerConfig::with_http3` serves QUIC on the TLS listener's UDP socket and emits `Alt-Svc`). `Version` still recognizes and degrades to 1.0 responses (disabling self-terminating streaming). Remaining protocol gaps (0-RTT / connection migration / Retry / server push) are named in [14 §4](agent/14-Nginx功能对齐.md); the alignment matrix is in [14](agent/14-Nginx功能对齐.md), progress in [01 §6.1](agent/01-项目总览.md), migration recipes in [17](docs/content/migration/nginx-to-xorevia.md).
- **No built-in database/session/auth**: `src/apps/app-shared/src/services/` uses a trait + in-memory placeholder; swapping in a real repository doesn't touch the routing layer.
- **`multipart` must be enabled explicitly**: feature `multipart` (not default) provides the `Multipart` extractor; the body is already fully materialized at the connection layer, so the ceiling is `max_body_bytes`, and the on-disk directory belongs to the business `AppState`.
- **Compression applies only to known-length bodies** (`Body::Fixed`, see `Compression::try_compress`): streaming bodies go chunked without buffering the whole file, avoiding memory amplification. The static engine keys compression results per encoding in its memory cache, so only the first miss pays the encoding cost.
- **No config files in library code / no forced env vars**: every framework switch is code; `cargo run`
  is WYSIWYG. The single exception is the atlas distribution, which reads one optional TOML whose
  keys map one-to-one onto real knobs (unknown keys, bad durations and uncompiled-feature sections all
  fail at startup — see [docs/08 §8](docs/content/reference/config-keys.md)).
- **Honesty first**: switches without a host implementation are never provided (features get deleted and the gap registered instead). Static-engine compression negotiation does not rank candidate algorithms by qvalue (it still prefers `.br`), `trust_proxy` remains a bare bool unless the `RealIp` middleware is configured with explicit trusted CIDRs, and multi-range responses default to a 16-range cap (`max_ranges(n)` overrides it) — these are **named** gaps, not bugs, see [14 §4](agent/14-Nginx功能对齐.md).

### Differences vs axum / hyper

| Dimension | xorevia | axum + hyper |
|------|----------|-------------|
| Message parsing | self-built incremental scan + `Bytes` slicing | `httparse` + `http` types |
| Type system | own `Request/Response/HeaderMap` | public types from the `http` crate |
| Dependency surface | tokio + bytes + memchr + serde/serde_json + socket2 (zero third-party HTTP deps in the protocol layer) | http/httparse/tower/sync_wrapper… |
| Trait design | `Handler<S, Args, Res>` + `ErasedHandler` | `Handler` + `FromRequestParts` (many blanket impls) |
| Configuration | code Builder (frozen at startup, no reload) | code Builder + middleware `Layer` (tower ecosystem) |
| Ecosystem reuse | can't consume tower services directly | tower middleware and the `http` ecosystem work out of the box |
| HTTP/2 | none externally (framing/HPACK exist as a crate, unwired; ALPN doesn't advertise h2) | hyper supports it |
| unsafe | forbidden in every crate | a little (`Pin`/buffer-related) |

Reasons to pick it: you need precise control over wire behavior, want the framework as a "readable
teaching implementation + controllable production piece", or require a minimal dependency tree. When you
need the tower ecosystem or h2, use axum/hyper.

## License

MIT.

