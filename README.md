# Xorevia Docs

[![Version](https://img.shields.io/badge/version-0.0.1--alpha.1-orange)](https://github.com/xorevia-dev)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

English | [简体中文](README_ZH.md)

The **documentation site** of the Xorevia framework, published at <https://docs.xorevia.net>: a Next.js static export (≈370k characters, ~140 pages of bilingual content — every config key, feature flag and component crate is generated from the source) hosted by a small standalone Rust server.

> This repo depends on [xorevia-lyra](https://github.com/xorevia-dev/xorevia-lyra) and [xorevia-core](https://github.com/xorevia-dev/xorevia-core) through relative path dependencies — see the clone requirement below.

## Clone requirement

The four repositories **must be cloned side by side** into one parent directory (`docs/server` resolves the framework as `../../xorevia-lyra/apps/app-lyra`):

```bash
mkdir xorevia && cd xorevia
git clone https://github.com/xorevia-dev/xorevia-core.git
git clone https://github.com/xorevia-dev/xorevia-lyra.git
git clone https://github.com/xorevia-dev/xorevia-docs.git    # this repo
# optional: xorevia-atlas (standalone distribution)
```

## Build & run

```bash
npm install && npm run build     # Next.js static export → out/
cd server
cargo run --release              # hosts out/ at http://127.0.0.1:53583
cargo run --release -- --addr 0.0.0.0:53583 --dir ../out   # custom bind / directory
```

## Layout

```text
content/          ~140 bilingual markdown pages (getting-started / guide / migration /
                  reference / sdk / contributing); reference/generated/ is produced from source
src/              Next.js 16 + shadcn (rhea) site chrome
out/              static export output (generated, not committed)
server/           standalone Cargo project (own workspace) hosting out/
```

The host deliberately mounts the export with `SpaMode::NotFound`: this is a **multi-page** site, so unknown paths must return 404 rather than falling back to a shell page. The loopback-only ops panel is disabled from outside through `AssemblyConfig` — the exact capability [xorevia-lyra](https://github.com/xorevia-dev/xorevia-lyra) exposes for external hosts.

## Content sources

Bilingual pages live under `content/<locale>/`; the generated reference (`reference/generated/`) is produced from the framework source, so config keys and feature tables cannot drift from the code for long.

## Links

- Framework source: [xorevia-core](https://github.com/xorevia-dev/xorevia-core)
- Distributions: [xorevia-atlas](https://github.com/xorevia-dev/xorevia-atlas) / [xorevia-lyra](https://github.com/xorevia-dev/xorevia-lyra)

## License

MIT
