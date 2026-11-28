import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import GithubSlugger from "github-slugger";

/**
 * 文档内容层：构建期从 docs/content/ 读 MD，解析 frontmatter，产出导航树。
 *
 * 为什么不用 gray-matter：本站 frontmatter 只有四个平铺的键，
 * 自己解析十几行就够，少一个依赖就少一份供应链与安装时间。
 *
 * 为什么用 fs 而不是 import：内容是数据不是代码，构建期读盘即可；
 * 静态导出后全部变成 HTML，运行时不需要 Node，也不需要文件系统。
 */

export type DocMeta = {
  title: string;
  description: string;
  section: string;
  order: number;
};

export type Doc = DocMeta & {
  /** 站点路由，例如 /guide/tls */
  slug: string;
  /** 原始 MD 正文（不含 frontmatter） */
  body: string;
};

export type NavItem = { title: string; slug: string };
export type NavSection = { key: string; title: string; items: NavItem[] };

const CONTENT_DIR = join(process.cwd(), "content");

/** 分组的显示顺序与中文名；未列出的分组排在后面，用 key 当标题。 */
const SECTION_ORDER: { key: string; title: string }[] = [
  { key: "getting-started", title: "开始" },
  { key: "guide", title: "指南" },
  { key: "migration", title: "从 nginx 迁移" },
  { key: "sdk", title: "客户端 SDK" },
  { key: "reference", title: "参考" },
  { key: "contributing", title: "参与贡献" },
];

function parseFrontmatter(raw: string): { meta: Partial<DocMeta>; body: string } {
  if (!raw.startsWith("---")) return { meta: {}, body: raw };
  const end = raw.indexOf("\n---", 3);
  if (end === -1) return { meta: {}, body: raw };
  const head = raw.slice(3, end);
  const body = raw.slice(end + 4).replace(/^\r?\n/, "");
  const meta: Record<string, string> = {};
  for (const line of head.split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) meta[key] = value;
  }
  return { meta: meta as Partial<DocMeta>, body };
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (name.endsWith(".md")) out.push(full);
  }
  return out;
}

function toSlug(file: string): string {
  const rel = relative(CONTENT_DIR, file).split(sep).join("/");
  const noExt = rel.replace(/\.md$/, "");
  // index.md 收敛成所在目录的路由，避免出现 /guide/index 这种重复入口
  const cleaned = noExt.replace(/(^|\/)index$/, "");
  return "/" + cleaned;
}

let cache: Doc[] | null = null;

export function getAllDocs(): Doc[] {
  if (cache) return cache;
  const docs: Doc[] = [];
  for (const file of walk(CONTENT_DIR)) {
    const { meta, body } = parseFrontmatter(readFileSync(file, "utf8"));
    const slug = toSlug(file);
    const fallbackTitle = slug.split("/").filter(Boolean).pop() ?? "文档";
    docs.push({
      title: meta.title ?? fallbackTitle,
      description: meta.description ?? "",
      section: meta.section ?? slug.split("/").filter(Boolean)[0] ?? "guide",
      order: Number.isFinite(Number(meta.order)) ? Number(meta.order) : 99,
      slug,
      body,
    });
  }
  docs.sort((a, b) => a.slug.localeCompare(b.slug));
  cache = docs;
  return docs;
}

export function getDoc(slug: string): Doc | undefined {
  const normalized = slug.startsWith("/") ? slug : "/" + slug;
  return getAllDocs().find((d) => d.slug === normalized.replace(/\/$/, "") || d.slug === normalized);
}

export function getNav(): NavSection[] {
  const docs = getAllDocs();
  const sections: NavSection[] = [];
  for (const { key, title } of SECTION_ORDER) {
    const items = docs
      .filter((d) => d.section === key)
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
      .map((d) => ({ title: d.title, slug: d.slug }));
    if (items.length) sections.push({ key, title, items });
  }
  const known = new Set(SECTION_ORDER.map((s) => s.key));
  for (const key of [...new Set(docs.map((d) => d.section))].filter((k) => !known.has(k)).sort()) {
    const items = docs
      .filter((d) => d.section === key)
      .sort((a, b) => a.order - b.order)
      .map((d) => ({ title: d.title, slug: d.slug }));
    sections.push({ key, title: key, items });
  }
  return sections;
}

/** 同一分组内的上一页/下一页，按导航顺序而不是字母序。 */
export function getPager(slug: string): { prev?: NavItem; next?: NavItem } {
  const flat = getNav().flatMap((s) => s.items);
  const i = flat.findIndex((item) => item.slug === slug);
  if (i === -1) return {};
  return { prev: flat[i - 1], next: flat[i + 1] };
}

/** 从正文抽 h2/h3 做页内目录；跳过代码块里的 # 行。 */
export function getToc(body: string): { id: string; text: string; depth: number }[] {
  // 必须与 rehype-slug 用同一个 slugger：它按文档顺序给重复标题追加 -1，
  // 自己手搓一套算法会在中文标题与重复标题上和正文里的 id 对不上。
  const slugger = new GithubSlugger();
  const out: { id: string; text: string; depth: number }[] = [];
  let inFence = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{2,3})\s+(.*)$/.exec(line);
    if (!m) continue;
    const text = m[2].trim().replace(/[*_`]/g, "");
    out.push({ id: slugger.slug(text), text, depth: m[1].length });
  }
  return out;
}