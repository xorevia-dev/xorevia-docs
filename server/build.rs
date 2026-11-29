//! 把 `../out` 的 Next.js 静态导出编译进二进制（零第三方依赖）。
//!
//! 部署时不再携带 `out/` 目录；可用 `XOREVIA_EMBED_WEB_DIR` 指向别的产物目录。
//! 构建前必须先在项目根执行 `npm run build` 生成 `out/`。

use std::path::{Path, PathBuf};

fn main() {
    println!("cargo:rerun-if-env-changed=XOREVIA_EMBED_WEB_DIR");

    let manifest = PathBuf::from(std::env::var_os("CARGO_MANIFEST_DIR").expect("CARGO_MANIFEST_DIR 由 cargo 提供"));
    let web = std::env::var_os("XOREVIA_EMBED_WEB_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|| manifest.join("../out"));

    if !web.is_dir() {
        panic!(
            "找不到静态导出目录 {}；先在 xorevia-docs 执行 `npm run build`（或设置 XOREVIA_EMBED_WEB_DIR）",
            web.display()
        );
    }

    let out = PathBuf::from(std::env::var_os("OUT_DIR").expect("OUT_DIR 由 cargo 提供"))
        .join("embedded_frontend.rs");

    let mut files = Vec::new();
    collect(&web, &web, &mut files);
    files.sort_by(|a, b| a.0.cmp(&b.0));
    for (_, path) in &files {
        println!("cargo:rerun-if-changed={}", path.display());
    }
    println!("cargo:rerun-if-changed={}", web.display());

    let mut src = String::from(
        "/// 构建期生成的静态资源表：`(URL 路径, 字节, 构建期 mtime)`。\n\
         /// 由 server/build.rs 生成，手动编辑无效。\n\
         pub static XOREVIA_FRONTEND_ASSETS: &[(&str, &[u8], u64)] = &[\n",
    );
    for (url, path) in &files {
        let modified = std::fs::metadata(path)
            .ok()
            .and_then(|m| m.modified().ok())
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_secs())
            .unwrap_or(0);
        let literal = format!("{:?}", path.to_string_lossy().replace('\\', "/"));
        src.push_str(&format!("    ({:?}, include_bytes!({}), {}),\n", url, literal, modified));
    }
    src.push_str("];\n");
    std::fs::write(&out, src).expect("写入嵌入表失败");
}

/// 递归收集普通文件，生成以 `/` 开头的 URL 路径。
fn collect(base: &Path, dir: &Path, out: &mut Vec<(String, PathBuf)>) {
    let Ok(entries) = std::fs::read_dir(dir) else { return };
    for entry in entries.flatten() {
        let path = entry.path();
        let Ok(kind) = entry.file_type() else { continue };
        if kind.is_dir() {
            collect(base, &path, out);
        } else if kind.is_file() {
            let rel = path.strip_prefix(base).unwrap_or(&path);
            let url = format!("/{}", rel.to_string_lossy().replace('\\', "/"));
            out.push((url, path));
        }
    }
}
