# C# 风格与惯用法

适用于 C# 应用和类库。公共 API 的命名与可空性属于调用契约，修改时核对已有调用方。通用设计原则见[设计模式](../patterns.md)。

## 命名与类型选择

- 沿用项目的 `.editorconfig`。类型、命名空间、方法与公开成员用 `PascalCase`；接口加 `I` 前缀，attribute 类以 `Attribute` 结尾，非 flags 枚举用单数名词、flags 枚举用复数。参数、局部变量和私有/内部非常量字段用 `camelCase`，私有/内部实例字段加 `_` 前缀（静态字段 `s_` 是可选团队约定）；常量一律 `PascalCase`。record 的位置参数会成为公开属性，用 `PascalCase`；class/struct 的主构造函数参数用 `camelCase`。泛型参数用描述性名字并加 `T` 前缀，单字母 `T` 仅在自明时使用。
- 类型能用右侧表达式直接看出时用 `var`，返回类型影响理解时显式写出；数据类型用语言关键字（`string`、`int`）而不用运行时类型名（`String`、`Int32`）。短字符串拼接用插值，循环内大量拼接用 `StringBuilder`，多行文本优先原始字符串字面量。
- 有独立身份或需要 EF Core 跟踪的实体用 `class`，EF Core 依赖引用相等跟踪实体，不要把实体声明为 `record`。按成员值判等的数据用 `record`；`record` 不保证不可变，`with` 是浅复制，引用类型成员仍可能共享可变状态。仅当类型逻辑上表示单个值、实例小于 16 字节、不可变且不常装箱时才定义 `struct`，并优先 `readonly struct`；其余情况一律用 `class`。
- 启用可空引用类型时，用 `T?` 表达允许缺失的引用，通过分支检查或初始化消除警告；可空注解是纯编译期特性，不改变运行时行为。`!` 只抑制静态分析，不能验证外部输入。公共入口需要运行时非空契约时显式检查，目标框架支持时可用 `ArgumentNullException.ThrowIfNull`。

## 异步、异常与生命周期

- 遵循基于任务的异步模式（TAP）。异步方法通常以 `Async` 结尾，返回 `Task` 或 `Task<T>`（事件处理器和框架回调可不加后缀）；`async void` 仅用于要求 `void` 签名的事件处理器——它的异常无法在外部捕获，也难以测试。`async` 方法体内要有 `await`，否则方法同步执行、白白生成状态机。
- I/O 密集操作直接 `await`；`Task.Run` 只用于把 CPU 密集计算移到后台线程。取任务结果用 `await` 而不用 `.Result`、`.Wait()`；等待多个任务用 `await Task.WhenAll/WhenAny` 而不用 `WaitAll/WaitAny`；异步等待用 `await Task.Delay` 而不用 `Thread.Sleep`——同步阻塞异步任务可能死锁。用 LINQ 生成任务序列时先 `ToList()`/`ToArray()` 立即求值，让任务并发启动，避免延迟执行到枚举时才发起调用。
- 操作支持取消时，将调用方的 `CancellationToken` 传给可取消的下游操作（含带可选令牌参数的重载）。长时间计算在可安全中止的位置调用 `ThrowIfCancellationRequested()`；取消是协作式的，以 `OperationCanceledException` 传播取消状态，不要当作一般故障吞掉。发起方创建 `CancellationTokenSource` 并负责释放它。
- 对常见解析失败用 `TryParse` 等 Try 模式避免异常。只捕获能恢复或需转换的异常，`catch` 按派生程度从最具体到最一般排序；无法处理时留给上层。在同一 `catch` 中原样重抛用 `throw;`，`throw ex;` 会重置堆栈。转换成更有意义的异常时，把原异常作为 `InnerException` 传入。
- 谁拥有资源，谁负责释放。对当前作用域拥有的 `IDisposable` 用 `using`，异步释放用 `await using`；类拥有可释放成员时自身实现释放模式并级联释放，`Dispose` 要幂等（重复调用不抛异常、不再做事）。容器创建的服务由容器按生命周期释放，业务代码不要对注入的依赖调用 `Dispose`；自己 `new` 出来注册进容器的实例容器不负责释放。
- 使用内置 DI 时，通过构造函数声明依赖，避免服务定位（`IServiceProvider.GetService`）、静态访问服务，以及注册期调用 `BuildServiceProvider`。单例需要使用 scoped 服务时，通过 `IServiceScopeFactory.CreateScope` 为每个工作单元创建作用域，在其中解析和使用服务；启用 scope 校验，防止单例捕获 scoped 服务。不要把可释放服务注册为 transient 并从根容器解析——容器会持有引用直到自身释放，造成内存泄漏；这类需求用工厂创建并自行释放。
- LINQ 查询延迟执行且结果不缓存。对未知来源的 `IEnumerable<T>`，先 `Count()` 再遍历会重复执行查询或触发两次副作用。只需一遍时单次遍历；确需重复读取同一批结果时，在能承担内存成本的位置物化一次（已知底层是 `List`/数组时可直接转换）。
