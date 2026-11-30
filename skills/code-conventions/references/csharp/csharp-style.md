# C# 风格与惯用法

适用于 C# 应用和类库。公共 API 的命名与可空性属于调用契约，修改时核对已有调用方。通用设计原则见[设计模式](../patterns.md)。

## 命名与类型选择

- 沿用项目的 `.editorconfig`。通常类型和公开成员用 `PascalCase`，接口用 `I` 前缀，参数和局部变量用 `camelCase`。右侧能直接看出类型时用 `var`，返回类型影响理解时显式写出。[命名约定](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/identifier-names) · [编码约定](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/coding-conventions)
- 有独立身份或需要 EF Core 跟踪的实体用 `class`；按成员值判等的数据可用 `record`；小且适合按值复制的不可变值可用 `readonly struct`。记录的 `with` 是浅复制，引用类型成员仍可能共享可变状态。[记录类型](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/records) · [类与结构体的选择](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/choosing-between-class-and-struct)
- 启用可空引用类型时，用 `T?` 表达允许缺失的引用，通过分支检查或初始化消除警告。`!` 只抑制静态分析，不能验证外部输入。公共入口需要运行时非空契约时显式检查，目标框架支持时可用 `ArgumentNullException.ThrowIfNull`。[可空引用类型](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/null-safety/nullable-reference-types)

## 异步、异常与生命周期

- 遵循基于任务的异步模式（TAP）。异步方法通常以 `Async` 结尾，返回 `Task` 或 `Task<T>`；`async void` 仅用于要求 `void` 签名的事件处理器。直接 `await` 异步 I/O，避免用 `Task.Run` 包装它，或在异步调用链上用 `.Result`、`.Wait()` 阻塞线程。[异步场景](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/async-scenarios)
- 操作支持取消时，将调用方的 `CancellationToken` 传给可取消的下游操作。长时间计算在可安全中止的位置调用 `ThrowIfCancellationRequested()`，保留取消状态，避免当作一般故障吞掉。[令牌传递](https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca2016) · [协作式取消](https://learn.microsoft.com/en-us/dotnet/standard/threading/cancellation-in-managed-threads)
- 对常见解析失败用 `TryParse`。只捕获能恢复或需转换的异常；在同一 `catch` 中原样重抛用 `throw;`，`throw ex;` 会重置堆栈。转换成更有意义的异常时，把原异常作为 `InnerException` 传入。[异常最佳实践](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)
- 谁拥有资源，谁负责释放。对当前作用域拥有的 `IDisposable` 用 `using`，异步释放用 `await using`。容器创建的服务由容器释放。使用内置 DI 时，通过构造函数声明依赖，避免业务代码通过 `IServiceProvider.GetService` 隐式查找。单例需要使用 scoped 服务时，在每个工作单元创建作用域，并在其中解析和使用服务。[释放模式](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/implementing-dispose) · [依赖注入指南](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines)
- LINQ 查询可能延迟执行。对未知来源的 `IEnumerable<T>`，先 `Count()` 再遍历可能重复查询或触发两次副作用。只需一遍时单次遍历；确需重复读取同一批结果时，在能承担内存成本的位置物化一次。[重复枚举 CA1851](https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca1851)
