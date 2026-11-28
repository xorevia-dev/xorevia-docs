"use client";

import { useEffect, useState } from "react";

/**
 * 主题切换：暗色类挂在 <html> 上，与 Tailwind v4 的 dark variant 对齐。
 * 首屏由 layout 里的内联脚本先定好类，避免闪烁；这里只负责后续交互与持久化。
 */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("xorevia-docs-theme", next ? "dark" : "light");
    } catch {
      // 隐私模式下 localStorage 可能不可用；主题仍然在本次会话内生效
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "切换到亮色模式" : "切换到暗色模式"}
      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <span aria-hidden className="text-sm">{dark ? "☀" : "☾"}</span>
    </button>
  );
}