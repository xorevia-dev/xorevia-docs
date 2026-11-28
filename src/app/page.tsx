import Link from "next/link";
import { getNav } from "@/lib/content";

const HIGHLIGHTS = [
  {
    title: "手写协议内核",
    body: "HTTP/1.1 解析与序列化全部自研，协议层零第三方 HTTP 依赖；HTTP/2 与 HTTP/3(QUIC) 同样自建。",
  },
  {
    title: "按 nginx 分层对齐",
    body: "62 个能力 feature，对应 nginx 的核心 / 标准模块 / --with-* 可选模块；等价、部分、缺失三档逐条登记。",
  },
  {
    title: "不做假开关",
    body: "每个 feature 都必须绑定真实宿主实现。做不到就删掉控制并登记缺口，未实现的路径返回错误而不是成功。",
  },
  {
    title: "可裁剪到最小内核",
    body: "Lite / Standard / Full 三个预设包，default-features = false 可只留协议内核 + 运行时 + 路由。",
  },
];

export default function HomePage() {
  const nav = getNav();

  return (
    <div className="mx-auto w-full max-w-[1400px] px-6">
      <section className="border-b border-border py-20">
        <p className="mb-4 inline-flex rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
          高性能 Rust Web 框架
        </p>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          手写 HTTP/1.1 内核，
          <br />
          按 nginx 的模块分层对齐能力。
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground text-pretty">
          Xorevia 既是一个可以直接当 nginx 用的二进制（静态托管、反向代理、TLS、限流熔断），
          也是一个可以嵌进你自己进程的 Rust 框架。这份文档覆盖从第一次启动到迁移上线、
          再到参与贡献的全过程。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link prefetch={false}
            href="/getting-started/quickstart"
            className="inline-flex h-11 items-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            快速开始
          </Link>
          <Link prefetch={false}
            href="/migration/nginx-to-xorevia"
            className="inline-flex h-11 items-center rounded-md border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
          >
            从 nginx 迁移
          </Link>
          <Link prefetch={false}
            href="/contributing/guide"
            className="inline-flex h-11 items-center rounded-md px-6 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            参与贡献 →
          </Link>
        </div>

        <div className="mt-12 overflow-x-auto rounded-lg border border-border bg-muted/40 p-4">
          <pre className="text-[13px] leading-6">
            <code>{`cd src
cargo run                       # 独立版：纯 API，127.0.0.1:8080
curl http://127.0.0.1:8080/api/health`}</code>
          </pre>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 border-b border-border py-16 sm:grid-cols-2">
        {HIGHLIGHTS.map((item) => (
          <div key={item.title} className="rounded-lg border border-border p-6">
            <h2 className="text-base font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="py-16">
        <h2 className="text-2xl font-semibold tracking-tight">文档目录</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          共 {nav.reduce((n, s) => n + s.items.length, 0)} 篇。实现细节与架构取舍在仓库的
          <code className="mx-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">agent/</code>
          分册里，本站只放使用文档。
        </p>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {nav.map((section) => (
            <div key={section.key} className="rounded-lg border border-border p-6">
              <h3 className="text-sm font-semibold tracking-wide uppercase">{section.title}</h3>
              <ul className="mt-4 flex flex-col gap-2">
                {section.items.map((item) => (
                  <li key={item.slug}>
                    <Link prefetch={false}
                      href={item.slug}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}