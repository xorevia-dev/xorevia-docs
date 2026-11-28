import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { SiteSidebar } from "@/components/site-sidebar";
import { Toc } from "@/components/toc";
import { getAllDocs, getDoc, getNav, getPager, getToc } from "@/lib/content";

type Params = { slug: string[] };

export function generateStaticParams(): Params[] {
  return getAllDocs().map((doc) => ({
    slug: doc.slug.split("/").filter(Boolean),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDoc("/" + slug.join("/"));
  if (!doc) return { title: "未找到文档" };
  return { title: doc.title, description: doc.description };
}

export default async function DocPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const path = "/" + slug.join("/");
  const doc = getDoc(path);
  if (!doc) notFound();

  const nav = getNav();
  const toc = getToc(doc.body);
  const { prev, next } = getPager(doc.slug);

  return (
    <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-10 px-6 py-10 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_200px]">
      <aside className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 pb-8">
          <SiteSidebar nav={nav} />
        </div>
      </aside>

      <article className="min-w-0">
        <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {nav.find((s) => s.key === doc.section)?.title ?? doc.section}
        </p>
        <Markdown body={doc.body} />

        {(prev || next) && (
          <nav
            aria-label="上一页 / 下一页"
            className="mt-16 grid grid-cols-1 gap-4 border-t border-border pt-8 sm:grid-cols-2"
          >
            {prev ? (
              <Link prefetch={false}
                href={prev.slug}
                className="group rounded-lg border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/40"
              >
                <span className="text-xs text-muted-foreground">上一页</span>
                <span className="mt-1 block font-medium group-hover:text-primary">
                  ← {prev.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link prefetch={false}
                href={next.slug}
                className="group rounded-lg border border-border p-4 text-right transition-colors hover:border-primary/40 hover:bg-muted/40 sm:col-start-2"
              >
                <span className="text-xs text-muted-foreground">下一页</span>
                <span className="mt-1 block font-medium group-hover:text-primary">
                  {next.title} →
                </span>
              </Link>
            )}
          </nav>
        )}
      </article>

      <aside className="hidden xl:block">
        <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pb-8">
          <Toc entries={toc} />
        </div>
      </aside>
    </div>
  );
}