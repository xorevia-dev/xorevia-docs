import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeHighlight from "rehype-highlight";
import type { ComponentPropsWithoutRef } from "react";

/**
 * MD 渲染：全部在服务端组件里完成，静态导出后是纯 HTML，客户端不需要 MD 解析器。
 *
 * 为什么自己写渲染映射而不是引一套文档主题：站内链接必须走 next/link 才能预取，
 * 代码块与表格要套 shadcn 的边框/底色变量，这些都得落到具体的 DOM 上。
 */

function Anchor({ id }: { id?: string }) {
  if (!id) return null;
  return (
    <a
      href={`#${id}`}
      aria-label="链接到本节"
      className="ml-2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
    >
      #
    </a>
  );
}

export function Markdown({ body }: { body: string }) {
  return (
    <div className="text-[15px] leading-7">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, [rehypeHighlight, { detect: true, ignoreMissing: true }]]}
        components={{
          h1: ({ children, ...props }: ComponentPropsWithoutRef<"h1">) => (
            <h1
              {...props}
              className="group mt-2 mb-6 scroll-mt-24 text-3xl font-bold tracking-tight text-balance"
            >
              {children}
              <Anchor id={props.id} />
            </h1>
          ),
          h2: ({ children, ...props }: ComponentPropsWithoutRef<"h2">) => (
            <h2
              {...props}
              className="group mt-12 mb-4 scroll-mt-24 border-b border-border pb-2 text-xl font-semibold tracking-tight"
            >
              {children}
              <Anchor id={props.id} />
            </h2>
          ),
          h3: ({ children, ...props }: ComponentPropsWithoutRef<"h3">) => (
            <h3
              {...props}
              className="group mt-8 mb-3 scroll-mt-24 text-base font-semibold tracking-tight"
            >
              {children}
              <Anchor id={props.id} />
            </h3>
          ),
          h4: (props: ComponentPropsWithoutRef<"h4">) => (
            <h4 {...props} className="mt-6 mb-2 scroll-mt-24 text-sm font-semibold" />
          ),
          p: (props: ComponentPropsWithoutRef<"p">) => (
            <p {...props} className="my-4 text-pretty text-foreground/90" />
          ),
          a: ({ href, children, ...props }: ComponentPropsWithoutRef<"a">) => {
            const target = href ?? "";
            const internal = target.startsWith("/") || target.startsWith("#");
            if (internal) {
              return (
                <Link prefetch={false}
                  href={target}
                  className="font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
                >
                  {children}
                </Link>
              );
            }
            return (
              <a
                {...props}
                href={target}
                target="_blank"
                rel="noreferrer noopener"
                className="font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
              >
                {children}
              </a>
            );
          },
          ul: (props: ComponentPropsWithoutRef<"ul">) => (
            <ul {...props} className="my-4 list-disc space-y-2 pl-6 marker:text-muted-foreground" />
          ),
          ol: (props: ComponentPropsWithoutRef<"ol">) => (
            <ol {...props} className="my-4 list-decimal space-y-2 pl-6 marker:text-muted-foreground" />
          ),
          li: (props: ComponentPropsWithoutRef<"li">) => <li {...props} className="pl-1" />,
          blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
            <blockquote
              {...props}
              className="my-6 rounded-r-md border-l-2 border-primary/40 bg-muted/40 py-1 pr-4 pl-4 text-muted-foreground italic"
            />
          ),
          hr: (props: ComponentPropsWithoutRef<"hr">) => (
            <hr {...props} className="my-10 border-border" />
          ),
          table: (props: ComponentPropsWithoutRef<"table">) => (
            <div className="my-6 overflow-x-auto rounded-lg border border-border">
              <table {...props} className="w-full border-collapse text-sm" />
            </div>
          ),
          thead: (props: ComponentPropsWithoutRef<"thead">) => (
            <thead {...props} className="bg-muted/60" />
          ),
          th: (props: ComponentPropsWithoutRef<"th">) => (
            <th
              {...props}
              className="border-b border-border px-4 py-2.5 text-left font-semibold whitespace-nowrap"
            />
          ),
          td: (props: ComponentPropsWithoutRef<"td">) => (
            <td {...props} className="border-b border-border/60 px-4 py-2.5 align-top" />
          ),
          pre: (props: ComponentPropsWithoutRef<"pre">) => (
            <pre
              {...props}
              className="my-5 overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 text-[13px] leading-6"
            />
          ),
          code: ({ className, children, ...props }: ComponentPropsWithoutRef<"code">) => {
            // 块级代码由 pre 包裹并带 language-* 类；行内代码没有语言类
            const isBlock = /language-|hljs/.test(className ?? "");
            if (isBlock) {
              return (
                <code {...props} className={`${className ?? ""} font-mono`}>
                  {children}
                </code>
              );
            }
            return (
              <code
                {...props}
                className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em] text-foreground"
              >
                {children}
              </code>
            );
          },
          img: (props: ComponentPropsWithoutRef<"img">) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img {...props} alt={props.alt ?? ""} loading="lazy" className="my-6 max-w-full rounded-lg border border-border" />
          ),
          strong: (props: ComponentPropsWithoutRef<"strong">) => (
            <strong {...props} className="font-semibold text-foreground" />
          ),
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}