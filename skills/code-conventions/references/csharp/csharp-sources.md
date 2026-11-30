# C# 规范来源

供维护者复查 C# 四篇规范的主题与出处。

## csharp-style.md

| 规范章节 / 要点 | 来源 |
|---|---|
| 命名与类型选择 · 命名约定（PascalCase/camelCase、`I`/`Attribute`/枚举单复数、`_`/`s_` 前缀、record 位置参数、泛型 `T` 前缀） | https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/identifier-names |
| 命名与类型选择 · `var` 判据、语言关键字类型、字符串插值/`StringBuilder`/原始字符串 | https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/coding-conventions |
| 命名与类型选择 · record 值相等、`with` 浅复制、EF Core 实体禁用 record | https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/records |
| 类型选择 · C# 15 的 union 与穷尽匹配，内存安全特性的预览边界 | https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-15 |
| 命名与类型选择 · 可复用框架 API 选择 struct 的四项建议（单一值、<16 字节、不可变、少装箱） | https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/choosing-between-class-and-struct |
| 命名与类型选择 · 可空引用类型是编译期特性、`T?` 注解与 null 状态分析 | https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/null-safety/nullable-reference-types |
| 异步 · TAP、`Async` 后缀、`async void` 仅事件处理器、`await` 替代阻塞 API、LINQ 任务序列立即求值 | https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/async-scenarios |
| 异步 · 等待 WhenAny 返回的任务才会观察其异常或取消 | https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.whenany |
| 异步 · 向下游转发 `CancellationToken`（含可选参数重载） | https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca2016 |
| 异步 · 协作式取消、`CancellationTokenSource` 释放、`OperationCanceledException` | https://learn.microsoft.com/en-us/dotnet/standard/threading/cancellation-in-managed-threads |
| 异常 · Try 模式、只捕获可处理异常、catch 排序、`throw;` 保留堆栈、InnerException | https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions |
| 生命周期 · 释放模式、级联释放、`Dispose` 幂等、容器负责释放 | https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/implementing-dispose |
| 生命周期 · 构造函数注入、避免服务定位/`BuildServiceProvider`、scope 校验、transient 可释放服务泄漏、`IServiceScopeFactory.CreateScope` | https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines |
| 生命周期 · LINQ 延迟执行与重复枚举、物化一次 | https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca1851 |

## csharp-tools.md

| 规范章节 / 要点 | 来源 |
|---|---|
| 选择 SDK · `global.json` 完整版本号、`rollForward` 策略、从工作目录向上查找 | https://learn.microsoft.com/en-us/dotnet/core/tools/global-json |
| 选择 C# 版本 · TFM 决定默认语言版本、禁 `latest`、`preview` 不进生产 | https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/configure-language-version |
| 选择 C# 版本 · 未设 LangVersion 与显式 default 的区别 | https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-versioning |
| 风格与质量检查 · `EnableNETAnalyzers` 默认（.NET 5+）、`EnforceCodeStyleInBuild` 默认关闭 | https://learn.microsoft.com/en-us/dotnet/core/project-sdk/msbuild-props#enforcecodestyleinbuild |
| 风格与质量检查 · `dotnet format --verify-no-changes` 非零退出、可能编译并运行分析器 | https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-format |
| 验证改动 · 隐式 restore 与 `--no-restore`、CI 显式 restore | https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-build |
| 验证改动 · VSTest 与 Microsoft.Testing.Platform、`global.json` `test.runner`（.NET 10 SDK 起），DOTNET_TEST_RUNNER（.NET 11 SDK 起） | https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test |

## csharp-testing.md

| 规范章节 / 要点 | 来源 |
|---|---|
| 单元测试快而隔离、覆盖率不等于质量、命名与断言风格 | https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-best-practices |
| xUnit 参数化用例与数据源 | https://api.xunit.net/v3/4.0.0/Xunit.v3.ITheoryAttribute.html |
| 原规范写作参考 · 参数化测试（`[Theory]`/`[InlineData]`/`[MemberData]`）、行为命名、异步测试反模式（`Thread.Sleep`、`ToString()` 断言） | https://github.com/affaan-m/ECC/blob/main/skills/csharp-testing/SKILL.md |
| 异步断言必须 `await`，否则假绿 | https://xunit.net/xunit.analyzers/rules/xUnit2021 |
| `FakeTimeProvider`（`Microsoft.Extensions.TimeProvider.Testing` 包）、`Advance` 推进时间 | https://learn.microsoft.com/en-us/dotnet/core/extensions/timeprovider-testing |
| `WebApplicationFactory`/`Microsoft.AspNetCore.Mvc.Testing`、Web SDK 前提、单元/集成测试分项目、集成测试只覆盖关键基础设施场景 | https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests |
| 生产同引擎测试、Testcontainers、InMemory/mock `DbSet` 不能证明数据库语义、SQLite 方言差异、repository 边界替身 | https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy |

## csharp-security.md

| 规范章节 / 要点 | 来源 |
|---|---|
| `BinaryFormatter` 不可安全化、.NET 9 起抛异常、危险替代序列化器清单 | https://learn.microsoft.com/en-us/dotnet/standard/serialization/binaryformatter-security-guide |
| `[JsonDerivedType]` 显式多态契约、未知类型判别符的处理、判别符配置 | https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/polymorphism |
| `FromSql`/`ExecuteSql` 插值参数化（EF Core 7+）、`FromSqlRaw` 注入风险、列名白名单 | https://learn.microsoft.com/en-us/ef/core/querying/sql-queries |
| 证书验证回调不得恒真、限定主机与证书的自定义验证 | https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca5359 |
| `dotnet user-secrets` 明文存储仅限开发、Development 自动加载、`__` 层级键 | https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets |
| NuGet Audit 版本矩阵、`NuGetAuditMode` 默认值（net10.0+ 为 all）、NU1900–NU1905、`auditSources`、传递依赖修复策略与 `dotnet nuget why` | https://learn.microsoft.com/en-us/nuget/concepts/auditing-packages |
| `dotnet package list`（.NET 10 起名词前置）与 `dotnet list package`（SDK 5.0.200–9） | https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-package-list |
| NuGet 依赖来源追踪的 SDK 版本边界 | https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-nuget-why |
