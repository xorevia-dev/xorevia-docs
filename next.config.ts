import type { NextConfig } from "next";

/**
 * 文档站是**纯静态导出**：后端是 Rust（Xorevia 内嵌版），没有 Node 服务器。
 *
 * trailingSlash 必须开：导出后 /guide/tls 会变成 guide/tls/index.html，
 * Xorevia 的静态引擎按目录索引命中；不开则导出成 guide/tls.html，
 * 而 /guide/tls 这个 URL 在静态引擎里没有对应文件，深链接会 404。
 *
 * cacheComponents / partialPrefetching 是 Next 16 的动态渲染特性，
 * 与 output: "export" 不兼容，这里去掉。
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;