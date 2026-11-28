---
title: Caddy / Apache 配置加载
description: 用 --caddyfile / --apache-conf 加载常见配置文件，按 nginx-conf 同口径映射到真实旋钮
section: guide
order: 12
---

# Caddy / Apache 配置加载

Atlas（独立版）除了 TOML 与 `nginx.conf`，还能加载 Caddyfile 与 Apache httpd.conf 的**常用子集**。三者共用同一条纪律：只翻译能落到 `StandaloneConfig` 真实旋钮的指令，**其它指令启动期报错**，不制造"配置看着生效"的假象。

```bash
xorevia --caddyfile ./Caddyfile --check
xorevia --apache-conf ./httpd.conf --check
xorevia --caddyfile ./Caddyfile        # 启动；SIGHUP / -s reload 用同一语法重读
```

两个选项都需要以对应 feature 编译（`caddy-conf` / `apache-conf`）；未编译时给出明确错误而不是静默忽略。`--config` / `--nginx-conf` / `--caddyfile` / `--apache-conf` 互斥。

## Caddyfile 支持面

| Caddyfile | 落点 |
|---|---|
| 站点地址 `:8080` / `localhost:8080` | `server.listen` |
| `bind <addr>` | `server.listen` |
| `root [*] <path>`、`file_server` | `[static]` |
| `reverse_proxy [<path>] <url>...` | `[[proxy.route]]` |
| `tls <cert> <key>` | `[tls]` |
| `import <file>` | 相对主配置目录展开，支持递归，循环报错 |

`encode`、`header`、`basicauth`、`redir`、`respond`、`log`、命名 matcher、`handle`/`route` 块等一律报错。

## Apache httpd.conf 支持面

| httpd.conf | 落点 |
|---|---|
| `Listen <addr\|port>`、`<VirtualHost addr:port>` | `server.listen` |
| `ServerName` | `server.server_name` |
| `DocumentRoot`、`<Directory <path>>` | `[static]` |
| `LimitRequestBody <bytes>` | `server.max_body_bytes` |
| `SSLCertificateFile` / `SSLCertificateKeyFile` | `[tls]` |
| `ProxyPass [<path>] <url>`、`ProxyPassReverse` | `[[proxy.route]]` |
| `ErrorDocument <code> <path>` | `[error_page]` |
| `Include <file>` | 相对主配置目录展开 |

`RewriteRule`、`Header`、`IfModule`、认证细项等一律报错。

## 与 nginx.conf 相同的安全闸

转换完成后复用 TOML 入口的语义校验，包括暴露面检查（公网监听必须配置面板 token 等）。`--check` 与真正启动走同一条翻译与校验路径。
