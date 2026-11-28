import type { LanguagePack } from "./index";

/** 文档站英文语言包：key 为源码中文原文，新增语言复制本文件替换 value 即可。 */
export const english: LanguagePack = {
  // 站点骨架
  "Xorevia 文档": "Xorevia Docs",
  "快速开始": "Quick start",
  "指南": "Guides",
  "迁移": "Migration",
  "参考": "Reference",
  "贡献": "Contributing",
  "跳到正文": "Skip to content",
  "文档": "Docs",
  "文档导航": "Documentation navigation",
  "主导航": "Main navigation",
  "Rust · 手写 HTTP/1.1 内核": "Rust · hand-written HTTP/1.1 kernel",
  "高性能 Rust Web 框架，按 nginx 模块分层对齐能力。":
    "A high-performance Rust web framework aligned with nginx's module tiers.",
  "本站由 Xorevia 内嵌版托管 · ": "Hosted by the embedded Xorevia distribution · ",
  "参与贡献": "Contribute",
  "参与贡献 →": "Contribute →",
  // 首页
  "高性能 Rust Web 框架": "High-performance Rust web framework",
  "手写 HTTP/1.1 内核，": "A hand-written HTTP/1.1 kernel,",
  "按 nginx 的模块分层对齐能力。": "aligned with nginx's module tiers.",
  "手写协议内核": "Hand-written protocol core",
  "HTTP/1.1 解析与序列化全部自研，协议层零第三方 HTTP 依赖；HTTP/2 与 HTTP/3(QUIC) 同样自建。":
    "HTTP/1.1 parsing and serialization are built in-house with zero third-party HTTP dependencies; HTTP/2 and HTTP/3 (QUIC) are self-built too.",
  "按 nginx 分层对齐": "nginx-style layering",
  "62 个能力 feature，对应 nginx 的核心 / 标准模块 / --with-* 可选模块；等价、部分、缺失三档逐条登记。":
    "62 capability features mirror nginx core, standard modules and --with-* optional modules, with equivalent / partial / missing tracked item by item.",
  "不做假开关": "No fake switches",
  "每个 feature 都必须绑定真实宿主实现。做不到就删掉控制并登记缺口，未实现的路径返回错误而不是成功。":
    "Every feature must bind to a real implementation; otherwise the control is removed and the gap recorded. Unimplemented paths return errors, not success.",
  "可裁剪到最小内核": "Trim down to the minimal kernel",
  "Lite / Standard / Full 三个预设包，default-features = false 可只留协议内核 + 运行时 + 路由。":
    "Lite / Standard / Full presets; default-features = false keeps only the protocol kernel, runtime and router.",
  "从 nginx 迁移": "Migrate from nginx",
  "文档目录": "Documentation index",
  " 篇。实现细节与架构取舍在仓库的": " pages. Implementation details and design trade-offs live in the repository's ",
  " 分册里，本站只放使用文档。": " volumes; this site contains usage docs only.",
  "页面未找到": "Page not found",
  "返回首页": "Back to home",
  "目录": "On this page",
};
