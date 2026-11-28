---
title: 静态资源托管
description: ServeDir 的完整行为契约——路径安全、缓存与校验器、压缩协商、Range、目录列表、SPA 回退与 try_files。
section: guide
order: 3
---

# 静态资源托管

静态引擎在 `xorevia-static`，门面路径 `xorevia::static_files`。它把磁盘目录挂到 URL 前缀上，
提供缓存、压缩、Range、目录列表与 SPA 回退——对标 nginx 的 `root` / `index` / `autoindex` /
`gzip_static` / `expires` / `try_files` 一族。

> **高频坑**：`ServeDir::dir(url_prefix, path)` —— **URL 前缀在前，磁盘路径在后**。
> 写反的表现是"静态全 404"。注意 `App::serve_dir(dir, url_prefix)` 的参数顺序**相反**，别混。

---

## 1. 最小可用

```rust
use xorevia::prelude::*;
use xorevia::static_files::ServeDir;

let engine = ServeDir::new()
    .dir("/", "src/frontend/web")     // 前缀在前
    .exclude_prefix("/api");          // 前后端同域时必配

App::new()
    .get("/api/health", health)
    .serve_engine(engine)
    .listen_str("127.0.0.1:8080")?
    .run()
    .await?;
```

TOML 形态（独立版）：

```toml
[static]
enabled = true
# 其余键见配置项参考
```

**`exclude_prefix("/api")` 是强制的**：未匹配的 API 路径必须返回 404 JSON，
而不是被 SPA 壳页吞成 200。这是被端到端用例钉住的不变式。

---

## 2. 四个真实 feature 开关

引擎的能力由四个 feature 门控，**门面必须逐个转发进组件 crate** 才有效果：

| 门面 feature | 转发到 | 关闭后的对外行为 |
|-------------|--------|------------------|
| `static-engine` | `dep:xorevia-static` | 整个引擎不编译，`ServeDir` 不存在 |
| `cache-control` | `xorevia-static/cache-control` | **不下发任何 `Cache-Control`**；目录 301 也只带 `Location`。自动策略仍参与"能不能进内存缓存"的判定，只是不发头 |
| `range` | `xorevia-static/range` | 不发 `Accept-Ranges`、**完全不解析 `Range`**：区间请求恒 200 全量，416 不再可能出现 |
| `compress` | `xorevia-static?/compress` | 动态压缩恒不生效 → 静态响应恒 identity（无 `Content-Encoding`、校验器不弱化为 `W/`、缓存键无编码后缀）。**磁盘 `.br`/`.gz` 预压缩变体仍原样发送**（不需要编码器） |

`cache-control` 与 `range` 都写成 `["static-engine", "xorevia-static/…"]`——先隐含引擎本身，
所以单开它们就能得到带 `Cache-Control`（或带 `Range`）的静态服务。

`compress` 用可选依赖语法 `xorevia-static?/compress`：**只有真的装了引擎时才转发**。
因此 `--no-default-features --features static-engine`（不含 compress）必须能独立通过编译。

> **没有 `precompress` 这个 feature。** 它作为假开关被删除了（全工作区零个 `#[cfg]` 判定点）。
> 预压缩是**运行时**开关：`ServeDir::precompressed_mode(Precompressed)`，默认 `On`。

---

## 3. 路径安全（全部满足才读盘）

文件名与 URL 都是**不可信输入**。引擎逐段校验：

- 拒绝 `.`、`..`、含 `:` 的段（阻断 `C:`、NTFS 备用数据流、设备名）；
- 拒绝 NUL 与 percent 编码绕过（`%2e%2e` 同样被拦）；
- `canonicalize` 之后**必须仍在挂载根内**——符号链接指向根外一律 403；
- 目录列表与读文件**同源**校验：目录本身可能是指向根外的符号链接。

这些由 `static_e2e::path_traversal_is_blocked` 等用例钉住。
测试必须用**裸 socket 发原始字节**：`HttpClient` 与浏览器会预归一化 `../`，测不出真实行为。

---

## 4. 请求处理决策树

```text
GET|HEAD /path
 ├─ 1. exclude_prefix 命中（如 /api）      → 404 JSON
 ├─ 2. 方法闸门                            → OPTIONS: 204 + Allow
 │                                           其它非 GET/HEAD: 405 + Allow
 │                                           GET/HEAD 且 uri == "*": 400
 ├─ 3. 路径安全                            → 403 / 404
 ├─ 4. 最长匹配挂载前缀                     → 无匹配 404
 ├─ 5. resolve_target 四选一：
 │      Redirect(loc) → 301 补尾斜杠
 │      File(path)    → 具体文件（含目录命中索引）
 │      Listing       → 目录且无索引：开列表就列这个目录，否则走回退
 │      Miss          → SPA 回退：NotFound → 404；Index/File → 壳页（仅无扩展名时）
 ├─ 6. 预压缩变体选择（.br/.gz）
 ├─ 7. metadata → 指纹{size, mtime}；TOCTOU 兜底：变成目录一律 404
 ├─ 8. 动态压缩协商 → 决定校验器是否弱化
 ├─ 9. If-Match / If-Unmodified-Since 不满足 → 412
 ├─10. 构建头部（Content-Type / ETag / Last-Modified / Cache-Control / …）
 ├─11. If-None-Match / If-Modified-Since 命中 → 304
 ├─12. Range 协商 → 206 / 416 / 200
 ├─13. 取字节：内存缓存命中 → Fixed；否则小文件读盘、大文件 Body::File 分段 64 KiB
 └─14. HEAD 与 GET 走完全相同路径，报体只在编码器阶段被抑制
```

**关键不变式**：协商（读侧预测键）、回填（写侧实际键）、校验器弱化**三处必须用同一个结论**。
三者曾经分开判断，导致"gzip 字节挂在 identity 键上，下一位没声明 `Accept-Encoding` 的客户端
拿到压缩字节却没有 `Content-Encoding`"的跨表示污染。

---

## 5. 缓存与校验器

| Builder | 作用 |
|---------|------|
| `memory_cache(bytes)` | 内存缓存字节上限 |
| `max_memory_file(bytes)` | 超过此大小的文件不进内存，走 `Body::File` 流式 |
| `cache_policy(CachePolicy)` | 自动 `Cache-Control` 策略 |
| `no_auto_cache_control()` | 关掉自动策略 |
| `trust_hashed_filenames(bool)` | 哈希命名文件（`app.a1b2c3.js`）→ `public, max-age=31536000, immutable` |
| `etag(bool)` | 是否下发 ETag |
| `revalidate_after(Duration)` | 重新校验窗口 |
| `cache_stats()` | 返回 `(条目数, 字节数, 命中率)` |
| `preload_all()` | 预热全部文件 |
| `invalidate(path)` / `invalidate_all()` | 失效单个 / 全部缓存条目 |

### 压缩与缓存绝不共用条目

这是被单测与 e2e 双重钉住的不变式：

- 缓存键 = 规范路径 + **NUL 分隔的编码后缀**；
- 预热缓存后，一个**不带** `Accept-Encoding` 的请求必须拿到 identity 字节且**无** `Content-Encoding`；
- 压缩响应的 ETag 必须**弱化为 `W/`**，且 `If-None-Match` 在弱校验下**永不命中**；
- `Vary: Accept-Encoding` 是幂等的，**绝不重复下发**。

### 没有 Accept-Encoding 就不压缩

RFC 9110 §12.5.3 允许服务端假定客户端接受任意编码，但实践中不带该头的多为
curl / 脚本 / 健康探针，它们不会解压，拿到压缩字节只会读到乱码。所以：**不声明就不压**。

---

## 6. 压缩

### 6.1 预压缩变体（磁盘上的 `.br` / `.gz`）

| Builder | 等价 nginx | 行为 |
|---------|-----------|------|
| `precompressed(bool)` | `gzip_static on/off` | 是否探测变体 |
| `precompressed_mode(Precompressed)` | — | `Off` / `On`（默认）/ `Always` |
| `precompressed_always(bool)` | `gzip_static always` | 同 `Always` |

- **`Always` 完全不看 `Accept-Encoding`**：有变体就发，br 优先；
- **`Off` 连探测都不做**。

### 6.2 动态压缩

| Builder | 作用 |
|---------|------|
| `compress_types(&[&str])` | 参与压缩的 MIME 列表 |
| `compress_threshold(min_bytes, quality)` | 最小字节门槛与质量（brotli 口径，gzip 内部换算） |

动态压缩有**负收益回退**：压完更大就退回 identity，并用**实际**编码回填缓存键。

---

## 7. Range

| Builder | 作用 |
|---------|------|
| `max_ranges(max)` | 多区间上限，**默认 16** |

- 单区间 → `206` + `Content-Range`；
- 多区间 → `multipart/byteranges`，边界自动生成，**不下发顶层 `Content-Length` / `Content-Range`**；
- 超过上限 → 退回 `200` 全量（不是报错）；
- 不可满足 → `416` + `Content-Range: bytes */total`；
- `If-Range` 与"未命中变体"先判，再解析区间。

关掉 `range` feature 时整段不执行，恒 200 全量。

---

## 8. 目录列表

`dir_listing(bool)`，**默认关**。

| Builder | 等价 nginx |
|---------|-----------|
| `dir_listing(bool)` | `autoindex on/off` |
| `dir_format(DirFormat)` | `autoindex_format`：`Html`（默认）/ `Json` / `Xml` / `Jsonp` |
| `dir_exact_size(bool)` | `autoindex_exact_size` |
| `dir_localtime(bool)` | `autoindex_localtime` |
| `dir_tz_offset_minutes(i32)` | 时区偏移 |
| `deny_prefixes(&[&str])` | 默认拒 `.` 开头、`node_modules`、`target` |

行为要点：

- 列的是**实际请求的目录**，不是挂载根（历史缺陷：子目录要么 404，要么把根的内容贴出来）；
- 条目目录优先、其后按名升序，**与文件系统枚举顺序无关**，跨平台稳定；
- 链接是**绝对路径**，条目名 percent 编码，挂子前缀也不会错链；
- 条目名与请求路径都过 `html_escape`——文件名是不可信输入，含 `< > & "` 的名字不得构成 XSS；
- **只带 `Content-Type` 与 `Content-Length`**，不带 `ETag` / `Last-Modified` / `Accept-Ranges` / `Cache-Control`。
  列表是即时生成的表示，拿目录 mtime 当校验器会在内容变化后给出错误的 304；
- 机器格式字段与 nginx 同义（`name`/`type`/`size`（仅文件）/`mtime`），`?C=`/`?O=` 排序同样生效；
  JSONP 回调名只接受合法 JS 标识符，缺参或非法名回 `400`；
- 关闭列表时**绝不泄漏目录里有哪些文件名**；
- 目录缺尾斜杠仍然先 301 补斜杠，与开不开列表无关。

---

## 9. SPA 回退与 try_files

| Builder | 作用 |
|---------|------|
| `spa_mode(SpaMode)` | `NotFound`（未命中即 404）/ `Index`（回 `index.html`）/ `File(...)` |
| `index_names(&[&str])` | 索引文件名列表 |
| `try_files(&[&str])` | nginx `try_files`，返回 `Result`（非法写法在**启动期**报错） |
| `try_files_list(TryFiles)` | 同上，接受已解析的列表 |
| `random_index(bool)` | nginx `random_index` |
| `download_dir(url_prefix, path)` | 下载目录（`Content-Disposition` 附件） |
| `override_mime(ext, mime)` | 覆盖扩展名 → MIME |
| `flv(bool)` / `mp4(bool)` | `flv` / `mp4` 伪流 |

**SPA 回退只在路径无扩展名时生效**：缺失的 `.js` / `.css` 必须是 404，
不能回壳页——否则浏览器会把 HTML 当脚本解析，报一堆莫名其妙的语法错。

纯手写多页站请把 `spa_mode` 设为 `SpaMode::NotFound`。

---

## 10. 前端产物怎么对接

`src/frontend/web/` 放的是**构建产物**，不是源码。任何框架的 `dist/` 整体拷进来即可：

| 前端框架 | 对接方式 |
|----------|----------|
| Vite / Vue | `npm run build` → `dist/*` 拷进 `src/frontend/web/`（`base: '/'`） |
| React (CRA/Vite) | 同上，`public/` 资源会一起进 `dist/` |
| Next.js 静态导出 | `next build`（`output: "export"`）→ `out/*`；深链回退靠 `SpaMode::Index` 或 `trailingSlash` |
| Astro / Nuxt (SSG) | `dist/` 或 `.output/public/` |
| 纯手写多页站 | 直接放文件，`spa_mode` 设 `NotFound` |

仓库自带同步脚本 `src/frontend/sync-web.mjs`（零第三方依赖，Node 18+）：
**先删旧产物再复制**。为什么必须"先删再复制"：Next.js 每次 build 都换 buildId 与 chunk 哈希，
覆盖式复制会把上一轮的 `_next/static/<oldBuildId>/` 全留在原地——静态引擎照样能把它们服务出去，
前端却再也不会引用。曾经因此出现两套 buildId 并存。

---

## 11. 已知边界

- 静态路径仍是**syscall 密集**的，比纯内存响应慢近一个数量级（约 5.3k vs 43k req/s）：
  每请求 2 次 `canonicalize`（符号链接逃逸防护）+ 1 次 `metadata` 指纹 + 预压缩变体探测，
  即使命中内存缓存也免不了这几趟。
- 多 Range 超过 16 段**故意**退回 200 全量，不是遗漏。
- 没有内部重定向栈，所以 `try_files` 的 `@named` 回退不支持。

---

## 相关页面

- [配置项参考](../reference/config-keys) —— `ServeDir` 与 `[static]` 全表
- [反向代理](reverse-proxy) —— 上游与缓存
- [治理](governance) —— 限流与并发闸门
- [从 nginx 迁移](../migration/nginx-to-xorevia) —— `root`/`index`/`autoindex`/`try_files` 逐条映射