# Rust 测试

沿用[通用测试规范](../testing.md)。测试名描述场景与预期，如 `rejects_order_when_insufficient_stock`。

| 场景 | 做法 |
|---|---|
| 单元、集成与基准 | 源文件内用 `#[cfg(test)] mod tests` 和 `#[test]` 覆盖有效与错误输入。包根 `tests/` 下每个顶层测试文件默认单独编译成集成测试程序，通过公共接口断言。Criterion 基准放 `benches/`。 |
| 参数与不变量 | 同一行为多组输入用 `rstest` 的 `#[case]`，复用 fixture；往返性质等不变量用 `proptest`，例如在可表示输入范围内验证 `parse(format(x)) == x`。 |
| 依赖替身 | 用生产代码已有的 trait 代替外部依赖；可用 `mockall` 指定输入及响应，通过服务入口验证结果。 |
| 异步与文档 | Tokio 项目用 `#[tokio::test]`，启用项目所需的运行时与宏。为公共 API 提供可运行的 Rust 文档示例，用 `cargo test --doc` 验证。 |
| 覆盖率 | 用 `cargo llvm-cov` 查看报告；业务逻辑行覆盖率目标 ≥ 80%，排除生成代码与 FFI 绑定后，使用 `cargo llvm-cov --fail-under-lines 80` 检查。重点核对分支和错误路径。 |
