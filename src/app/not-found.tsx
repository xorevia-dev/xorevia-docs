import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col items-start px-6 py-24">
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">找不到这一页</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        文档站只收录使用文档。实现细节与架构取舍在仓库的{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">agent/</code>{" "}
        分册里（本地文档，不随站点发布）。
      </p>
      <div className="mt-8 flex gap-3">
        <Link prefetch={false}
          href="/"
          className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          回到首页
        </Link>
        <Link prefetch={false}
          href="/getting-started/quickstart"
          className="inline-flex h-10 items-center rounded-md border border-border px-5 text-sm font-medium hover:bg-muted"
        >
          快速开始
        </Link>
      </div>
    </div>
  );
}