import type { Metadata } from "next";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleProvider } from "@/components/locale-provider";
import { LanguageSelect } from "@/components/language-select";
import "./globals.css";

// preset 指定 inter 字体；构建环境访问不到 fonts.googleapis.com，
// 因此走 globals.css 的系统字体栈（含中文栈），不引 next/font/google。

export const metadata: Metadata = {
  title: {
    default: "Xorevia 文档",
    template: "%s · Xorevia 文档",
  },
  description:
    "Xorevia：手写 HTTP/1.1 内核的高性能 Rust Web 框架。配置、静态托管、反向代理、TLS、治理、从 nginx 迁移与参与贡献的完整文档。",
};

const HEADER_LINKS = [
  { href: "/getting-started/quickstart", label: "快速开始" },
  { href: "/guide/static-files", label: "指南" },
  { href: "/migration/nginx-to-xorevia", label: "迁移" },
  { href: "/reference/config-keys", label: "参考" },
  { href: "/contributing/guide", label: "贡献" },
];

/** 首屏先定主题类，避免亮暗闪烁；读取失败就跟随系统。 */
const themeScript = `(function(){try{var t=localStorage.getItem("xorevia-docs-theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark");}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="font-sans antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <LocaleProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:ring-2 focus:ring-ring"
        >
          跳到正文
        </a>

        <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center gap-6 px-6">
            <Link prefetch={false} href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span
                aria-hidden
                className="inline-flex size-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
              >
                X
              </span>
              Xorevia
              <span className="hidden text-xs font-normal text-muted-foreground sm:inline">
                文档
              </span>
            </Link>

            <nav aria-label="主导航" className="hidden items-center gap-5 md:flex">
              {HEADER_LINKS.map((link) => (
                <Link prefetch={false}
                  key={link.href}
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-3">
              <span className="hidden rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground lg:inline">
                Rust · 手写 HTTP/1.1 内核
              </span>
              <LanguageSelect />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main id="main">{children}</main>

        <footer className="border-t border-border">
          <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-2 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>Xorevia — 高性能 Rust Web 框架，按 nginx 模块分层对齐能力。</p>
            <p>
              本站由 Xorevia 内嵌版托管 ·{" "}
              <Link prefetch={false} href="/contributing/guide" className="underline underline-offset-4 hover:text-foreground">
                参与贡献
              </Link>
            </p>
          </div>
        </footer>
        </LocaleProvider>
      </body>
    </html>
  );
}