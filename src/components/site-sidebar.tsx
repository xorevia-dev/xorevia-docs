"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavSection } from "@/lib/content";

/**
 * 侧边栏：导航树由服务端读 MD 生成后当 props 传进来，客户端只负责高亮与折叠。
 * 这样静态导出后不需要在浏览器里读文件系统，也不需要一个搜索服务。
 */
export function SiteSidebar({ nav }: { nav: NavSection[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(nav.map((s) => [s.key, true])),
  );

  return (
    <nav aria-label="文档导航" className="flex flex-col gap-6">
      {nav.map((section) => {
        const expanded = open[section.key] ?? true;
        return (
          <div key={section.key}>
            <button
              type="button"
              onClick={() => setOpen((prev) => ({ ...prev, [section.key]: !expanded }))}
              aria-expanded={expanded}
              className="mb-2 flex w-full cursor-pointer items-center justify-between text-xs font-semibold tracking-wide text-muted-foreground uppercase hover:text-foreground"
            >
              {section.title}
              <span aria-hidden className="text-[10px]">{expanded ? "−" : "+"}</span>
            </button>
            {expanded && (
              <ul className="flex flex-col gap-0.5 border-l border-border">
                {section.items.map((item) => {
                  const active = pathname === item.slug;
                  return (
                    <li key={item.slug}>
                      <Link prefetch={false}
                        href={item.slug}
                        aria-current={active ? "page" : undefined}
                        className={
                          "-ml-px block border-l py-1.5 pl-4 text-sm transition-colors " +
                          (active
                            ? "border-primary font-medium text-primary"
                            : "border-transparent text-muted-foreground hover:border-border hover:text-foreground")
                        }
                      >
                        {item.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}