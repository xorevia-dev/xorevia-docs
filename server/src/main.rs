//! Xorevia 文档站宿主：一个**独立项目**，只依赖 crates.io 上的框架门面 `xorevia-lite`。
//!
//! 这里是独立工作区，自己持有 `main`、tokio runtime 与信号处理；不引入任何业务发行版。
//! `build.rs` 把 `../out` 的静态导出编译进二进制，部署时无需携带站点目录。
//!
//! 为什么不用独立版：独立版会读 `config.toml`，而文档站只需要"一个静态根 + 一个监听地址"。
//!
//! 为什么用 `SpaMode::NotFound`：文档站是**多页站**，未知路径必须 404，不能回壳页。
//!
//! 用法：
//! ```bash
//! cd docs && npm run build          # Next.js 静态导出到 docs/out/
//! cd server && cargo run --release  # → http://127.0.0.1:53583（前端已编进二进制）
//! cargo run --release -- --addr 0.0.0.0:8099
//! ```

use std::sync::Arc;

include!(concat!(env!("OUT_DIR"), "/embedded_frontend.rs"));


/// 默认监听地址：50000-60000 段内随机选定（避开 Windows 排除段 50000-50059）。
/// 落在 Hyper-V/WinNAT 排除段里 bind 报 WSAEACCES(10013) 而不是"端口占用"。
const DEFAULT_ADDR: &str = "127.0.0.1:53583";

fn main() {
    let mut addr = DEFAULT_ADDR.to_string();

    let mut args = std::env::args().skip(1);
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "--addr" => addr = args.next().expect("--addr 需要一个值"),
            "--help" | "-h" => {
                println!("用法: xorevia-docs-server [--addr <host:port>]");
                return;
            }
            other => {
                eprintln!("未知参数 {other}（--help 看用法）");
                std::process::exit(2);
            }
        }
    }

    let runtime = tokio::runtime::Builder::new_multi_thread()
        .enable_all()
        .thread_name("xorevia-docs")
        .build()
        .expect("tokio runtime 可构建");

    runtime.block_on(async move {
        let fs = Arc::new(xorevia::static_files::EmbeddedFs::from_static(&XOREVIA_FRONTEND_ASSETS));
        let engine = xorevia::static_files::ServeDir::new()
            .embedded_dir("/", fs)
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