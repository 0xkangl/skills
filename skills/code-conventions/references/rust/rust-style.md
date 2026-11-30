# Rust 风格与惯用法

沿用[通用风格](../coding-style.md)与[设计模式](../patterns.md)。提交前按[工具链](rust-tools.md)运行 rustfmt 和 Clippy。rustfmt 默认缩进 4 空格、行宽目标 100。

## 命名、所有权与错误

- 函数、方法、变量、模块和代码中的 crate 名用 `snake_case`，类型、trait、枚举变体和类型参数用 `UpperCamelCase`，常量和静态项用 `SCREAMING_SNAKE_CASE`。生命周期用 `'a`、`'de` 等短名，需要区分语义时用 `'input`。
- 默认用 `let` 并返回新值。需原地更新或复用分配时用 `mut`。结果既可能借用又可能拥有数据时，可返回 `Cow<'_, str>` 等类型。
- 只读参数优先用 `&T`、`&str`、`&[T]`。要持有或消费值时取得所有权，例如构造函数接收 `impl Into<String>`。先理清借用期限，再决定是否需要 `clone()`。
- 可恢复错误用 `Result<T, E>` 和 `?` 传播。库暴露类型化错误（可用 `thiserror`），应用用 `anyhow` 的 `.with_context(|| ...)` 补充失败操作。测试可用 `unwrap()`；生产路径禁用 `unwrap()`，仅对已证明不可能失败的不变量使用说明理由的 `expect()`。
- 集合映射、过滤用迭代器链；有复杂分支或需提前退出时用循环。

## 类型与模块边界

- 在边界解析外部输入，用私有字段的 newtype 承载已验证值；同为整数的 `UserId` 和 `OrderId` 也应区分。多可选参数可用 builder，需限制外部实现的 trait 用私有 supertrait 封闭。
- 用带数据的 enum 表示互斥业务状态。逐项匹配封闭枚举，让新增状态暴露遗漏。对其他 crate 的 `#[non_exhaustive]` 枚举提供兜底分支。
- 按领域组织 `auth/`、`orders/`、`db/` 等模块。默认私有，crate 内共享用 `pub(crate)`，对外 API 用 `pub`，在 `lib.rs` 重导出公共入口。
- 使用方定义小 trait，用构造函数注入泛型实现或 `Box<dyn Trait>`。需要跨线程转移所有权时约束 `Send`，需要跨线程共享引用时约束 `Sync`。
