# Rust 工具链

本地和 CI 沿用项目的 Cargo、Makefile 或 just 入口。

| 用途 | 检查与边界 |
|---|---|
| 工具链 | 用 `rust-toolchain.toml` 的 `[toolchain]` 固定项目选定的 `channel` 版本及 `rustfmt`、`clippy` 组件。`Cargo.toml` 的 `rust-version` 声明最低支持版本（MSRV），在该版本验证兼容性。`edition` 决定各 crate 的语言语义；采用 2024 Edition 需要 Rust 1.85+。 |
| 格式与 lint | 本地 `cargo fmt`，CI 用 `cargo fmt --all -- --check`。对支持的目标与 feature 组合运行 `cargo clippy --all-targets -- -D warnings`；feature 可同时启用时加 `--all-features`，互斥时分别检查。需要额外约束时在 `Cargo.toml` 设 `[lints.rust]` 的 `unsafe_code = "warn"`、`[lints.clippy]` 的 `unwrap_used = "warn"`。 |
| 构建与发布 | `cargo build` 构建，`cargo build --release` 使用发布优化，按需要启用 LTO。显式声明 feature，按需关闭依赖默认 feature，避免间接启用重量级功能。应用提交 `Cargo.lock`；库也可提交以复现本仓 CI，下游解析依赖依据库的 `Cargo.toml`。以锁文件复现构建时加 `--locked`。 |
| 测试与审计 | 统一入口覆盖格式、lint、测试。常规测试用 `cargo test`；采用 nextest 的项目用 `cargo nextest run`，有文档测试的库另跑 `cargo test --doc`。覆盖率用 [cargo-llvm-cov](rust-testing.md)，审计执行 [cargo-audit 和 cargo-deny](rust-security.md)。 |
