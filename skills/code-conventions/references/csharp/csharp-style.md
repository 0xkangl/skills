# C# 风格与惯用法

适用于应用和类库。修改公共 API 命名、类型或可空性前核对调用契约。通用原则见[设计模式](../patterns.md)。

## 命名与类型

- 沿用 `.editorconfig`。类型、命名空间、方法、公开成员与常量用 `PascalCase`；接口前缀 `I`，特性类后缀 `Attribute`，枚举名用单数，flags 枚举用复数。参数、局部变量用 `camelCase`；私有/内部非常量字段用 `camelCase`，实例字段加 `_`，静态字段按团队惯例加 `s_`。record 位置参数用 `PascalCase`，class/struct 主构造参数用 `camelCase`。泛型参数用描述性 `T` 前缀，自明时可用单个 `T`。
- 声明右侧能看出类型时用 `var`，否则在类型影响理解时显式写出；用 `string`、`int` 等语言关键字。格式化短字符串用插值，循环中大量拼接用 `StringBuilder`，多行文本可用原始字符串（C# 11+）。
- 有独立身份或需 EF Core 引用跟踪的实体用 `class`，按成员值判等的数据用 `record`。`record` 可变，`with` 只做浅复制。可复用框架 API 的默认选择是类；当类型表示单一值、小于 16 字节、不可变且很少装箱时考虑 `readonly struct`。C# 15 支持用 `union` 表达有限案例，需逐项处理时用 `switch` 表达式检查遗漏。
- 启用可空引用类型时用 `T?` 表达允许缺失，用初始化或分支检查消除警告。注解和 `!` 作用于编译期分析；公共入口的运行时约束需显式检查，如目标支持的 `ArgumentNullException.ThrowIfNull`。

## 异步与异常

- TAP 方法通常以 `Async` 结尾并返回 `Task` 或 `Task<T>`；事件或框架回调沿用签名。`async void` 只用于必须返回 `void` 的事件处理器，调用方无法等待任务或通过它观察异常。标记 `async` 却没有 `await` 的方法同步执行。
- I/O 直接 `await`。需将 CPU 密集计算移到后台时用 `Task.Run`。避免 `.Result`、`.Wait()`、`WaitAll/WaitAny` 阻塞；分别用 `await`、`Task.WhenAll/WhenAny`。用 `WhenAny` 后还要等待先完成的任务才能观察其结果或异常。异步延时用 `Task.Delay`。LINQ 创建的一组任务若需立即启动或复用，用 `ToArray/ToList` 一次枚举。
- 转发调用方的 `CancellationToken`，包括带可选令牌的下游重载。长计算在可安全中止处调用 `ThrowIfCancellationRequested()`；以 `OperationCanceledException` 传播取消。创建 `CancellationTokenSource` 的一方负责释放。
- 常见输入失败用 `TryParse` 等 Try 模式。只捕获能恢复或需要转换的异常，`catch` 从具体到一般排序。同一 catch 内用 `throw;` 保留堆栈；转换异常时将原异常作为 `InnerException`。

## 资源、依赖与枚举

- 作用域拥有的资源用 `using` 或 `await using`；拥有可释放成员的类级联释放，并使 `Dispose` 幂等。容器创建的服务由容器释放；外部创建并以实例注册的对象由创建方释放。
- 通过构造函数注入，避免静态访问服务、服务定位（`GetService`）和注册时调用 `BuildServiceProvider`。启用 scope 校验；单例按工作单元用 `IServiceScopeFactory.CreateScope` 创建并释放作用域，在其中解析和使用 scoped 服务。从根容器解析可释放的 transient 会被保留至容器释放；需提前释放时用工厂创建并管理生命周期。
- LINQ 的延迟序列可能在每次枚举时重新查询或重复副作用。未知来源的 `IEnumerable<T>` 避免先 `Count()` 再遍历；需多次读取相同结果时，复用已知列表/数组，或在内存允许时一次物化。
