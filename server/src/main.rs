//! Xorevia 文档站宿主：一个**独立项目**，只依赖 crates.io 上的框架门面 `xorevia-lite`。
//!
//! 这里是独立工作区，自己持有 `main`、tokio runtime 与信号处理；不引入任何业务发行版，
//! 只把静态站点交给框架自己的 `ServeDir`。
//!
//! 为什么不用独立版：独立版会读 `config.toml`，而文档站只需要"一个静态根 + 一个监听地址"。
//!
//! 为什么用 `SpaMode::NotFound`：文档站是**多页站**，未知路径必须 404，不能回壳页。
//!
//! 用法：
//! ```bash
//! cd docs && npm run build          # Next.js 静态导出到 docs/out/
//! cd server && cargo run --release  # → http://127.0.0.1:8099
//! cargo run --release -- --addr 0.0.0.0:8099 --dir ../out
//! ```

use std::path::PathBuf;


/// 默认监听地址：50000-60000 段内随机选定（避开 Windows 排除段 50000-50059）。
/// 落在 Hyper-V/WinNAT 排除段里 bind 报 WSAEACCES(10013) 而不是"端口占用"。
const DEFAULT_ADDR: &str = "127.0.0.1:53583";

fn main() {
    let mut addr = DEFAULT_ADDR.to_string();
    // 相对本 crate 清单解析（docs/server → ../out = docs/out），不依赖当前工作目录：
    // 宿主可能从任意目录启动，用 cwd 会静默指向错误位置（表现为"全站 404"）。
    let mut dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../out");

    let mut args = std::env::args().skip(1);
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "--addr" => addr = args.next().expect("--addr 需要一个值"),
            "--dir" => dir = PathBuf::from(args.next().expect("--dir 需要一个值")),
            "--help" | "-h" => {
                println!("用法: xorevia-docs-server [--addr <host:port>] [--dir <静态导出目录>]");
                return;
            }
            other => {
                eprintln!("未知参数 {other}（--help 看用法）");
                std::process::exit(2);
            }
        }
    }

    // 产物缺失时立刻失败并说清怎么补，而不是起一个全站 404 的服务让人猜。
    if !dir.is_dir() {
        eprintln!(
            "找不到静态导出目录 {}；先在 docs/ 执行 `npm run build`",
            dir.display()
        );
        std::process::exit(1);
    }

    let runtime = tokio::runtime::Builder::new_multi_thread()
        .enable_all()
        .thread_name("xorevia-docs")
        .build()
        .expect("tokio runtime 可构建");

    runtime.block_on(async move {
        let engine = xorevia::static_files::ServeDir::new()
            .dir("/", &dir)
            .exclude_prefix("/api")
            .spa_mode(xorevia::SpaMode::NotFound)
            .precompressed(true)
            .dir_listing(false);

        let app = xorevia::App::new()
            .serve_engine(engine, "/")
            .listen_str(&addr)
            .expect("监听地址可解析");

        // 绑定发生在 run() 里，此刻 bound_addresses() 还是空的，只报请求的地址。
        println!("Xorevia 文档站启动于 http://{addr}");

        // 停机由宿主决定：框架不监听信号，宿主必须自己触发排空，
        // 否则在途请求会被直接 abort。
        let shutdown = app.shutdown();
        tokio::spawn(async move {
            if tokio::signal::ctrl_c().await.is_ok() {
                println!("收到 Ctrl+C，开始优雅排空");
                shutdown.trigger();
            }
        });

        app.run().await.expect("服务运行失败");
    });
}