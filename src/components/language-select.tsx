"use client";

/** 文档站语言切换：语言包由 lib/i18n 注册表提供，默认英文。 */
import { useI18n } from "@/components/locale-provider";

export function LanguageSelect() {
  const { locale, setLocale, languages } = useI18n();
  return (
    <select
      aria-label="Language"
      value={locale}
      onChange={(e) => setLocale(e.target.value)}
      className="rounded-md border border-border bg-background px-2 py-1 text-xs text-muted-foreground"
    >
      {languages.map((code) => (
        <option key={code} value={code}>
          {code === "en" ? "English" : code === "zh" ? "中文" : code}
        </option>
      ))}
    </select>
  );
}
