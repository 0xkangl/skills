# Rust 安全

沿用[通用安全基线](../security.md)。审查输入边界、算术边界与安全抽象所需的不变量。

- **密钥与日志。** 按[配置规范](../configuration.md)命名；从环境读取密钥（`std::env::var`），必需值缺失时启动失败。忽略本地 `.env`，使用 `secrecy` 包装敏感值，防止泄入日志或 `Debug`。对外将错误映射为状态码和通用消息，内部用 `tracing` 记录经脱敏的上下文；见[可观测性](../observability.md)。
- **输入和 SQL。** 在边界解析并验证后构造私有字段的 newtype，如 `Email::parse`。sqlx、Diesel、SeaORM 查询统一绑定输入值，禁用 `format!` 插入外部值。sqlx 的 PostgreSQL 查询使用 `$1`、MySQL 使用 `?`，再调用 `.bind(value)`。不能绑定的列名、排序方向仅从已知选项选择。
- **unsafe 和 FFI。** 优先安全 API，禁止以 `unsafe` 规避借用约束。将确需的不安全操作限制在可审查的最小块，每块用 `// SAFETY:` 说明前置条件如何成立；例如从裸指针创建共享引用，要证明有效性、对齐、初始化、生命周期和别名要求。公开的 `unsafe fn` 在 `# Safety` 记录调用方义务。即使在 `unsafe fn` 内也显式写出不安全操作块；2024 Edition 对省略该块默认告警。用安全接口封装 C 调用；2024 Edition 的外部声明块必须写 `unsafe extern`，声明方核对 ABI 和签名。
- **整数。** 长度、索引、金额等外部值参与运算时用 `checked_*` 处理溢出。业务明确要求封顶或模运算时分别用 `saturating_*`、`wrapping_*`。常规加减乘的溢出检查由 profile 的 `overflow-checks` 控制，默认 dev 开、release 关；有符号最小值除以或取余 `-1` 即使关闭检查也会 panic。
- **依赖。** 加 crate 前核对必要性与维护情况；锁文件策略见[工具链](rust-tools.md)。`cargo audit` 检查 RustSec 已知公告，CI 阻断高危项；`cargo deny check` 按配置核查许可与公告，`cargo tree -d` 定位重复版本及其引入路径。
