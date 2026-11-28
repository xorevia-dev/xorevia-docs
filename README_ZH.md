# Xorevia Docs

[![Version](https://img.shields.io/badge/version-0.0.1--alpha.1-orange)](https://github.com/xorevia-dev)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[English](README.md) | 简体中文

Xorevia 框架的**文档站**，发布于 <https://docs.xorevia.net>：Next.js 静态导出（约 37 万字符、140 页中英双语——每个配置键、feature 开关与组件 crate 都从源码生成），由一个小型独立 Rust 宿主托管。

> 本仓库通过相对路径 path 依赖 [xorevia-lyra](https://github.com/xorevia-dev/xorevia-lyra) 与 [xorevia-core](https://github.com/xorevia-dev/xorevia-core)——见下方克隆要求。

## 克隆要求

四个仓库**必须并列**放在同一父目录下（`docs/server` 按 `../../xorevia-lyra/apps/app-lyra` 相对路径引用框架）：

```bash
mkdir xorevia && cd xorevia
git clone https://github.com/xorevia-dev/xorevia-core.git
git clone https://github.com/xorevia-dev/xorevia-lyra.git
git clone https://github.com/xorevia-dev/xorevia-docs.git    # 本仓库
# 可选：xorevia-atlas（独立发行版）
```

## 构建与运行

```bash
npm install && npm run build     # Next.js 静态导出 → out/
cd server
cargo run --release              # 在 http://127.0.0.1:53583 托管 out/
cargo run --release -- --addr 0.0.0.0:53583 --dir ../out   # 自定义绑定 / 目录
```

## 目录速览

```text
content/          约 140 页双语 markdown（getting-started / guide / migration /
                  reference / sdk / contributing）；reference/generated/ 从源码生成
src/              Next.js 16 + shadcn（rhea）站点外壳
out/              静态导出产物（生成物，不入库）
server/           独立 Cargo 项目（独立 workspace），托管 out/
```

宿主刻意用 `SpaMode::NotFound` 挂载静态导出：这是**多页**站点，未知路径必须 404，而不是回退到壳页。仅回环的运维面板通过 `AssemblyConfig` 从外部关闭——这正是 [xorevia-lyra](https://github.com/xorevia-dev/xorevia-lyra) 面向外部宿主暴露的能力。

## 内容来源

双语页面在 `content/<locale>/` 下；`reference/generated/` 的生成参考直接产自框架源码，配置键与 feature 表不会与代码长期漂移。

## 相关链接

- 框架源码：[xorevia-core](https://github.com/xorevia-dev/xorevia-core)
- 发行版：[xorevia-atlas](https://github.com/xorevia-dev/xorevia-atlas) / [xorevia-lyra](https://github.com/xorevia-dev/xorevia-lyra)

## License

MIT
