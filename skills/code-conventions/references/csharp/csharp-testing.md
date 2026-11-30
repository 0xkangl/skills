# C# 测试

测试分层、AAA 和替身边界沿用[通用测试规范](../testing.md)。使用项目已有的 MSTest、NUnit 或 xUnit 及其断言库。

- **参数化同一条规则。** 以解析器为例，空串、非法输入和越界值若都应返回失败，可共享一条参数化测试；成功解析另测返回值。xUnit 用 `[Fact]` 表达单一场景，用 `[Theory]` 搭配 `[InlineData]` 或 `[MemberData]` 表达多组数据。测试数据只保留会影响该行为的字段。[Microsoft 单元测试实践](https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-best-practices) · [ECC C# 测试示例](https://github.com/affaan-m/ECC/blob/main/skills/csharp-testing/SKILL.md)
- **观察异步结果。** 异步测试返回 `Task`。等待被测任务，也等待异步断言，例如 xUnit 的 `await Assert.ThrowsAsync<FormatException>(() => ParseAsync(input));`。漏掉后一个 `await` 可能使本应失败的用例通过。[xUnit 异步断言规则](https://xunit.net/xunit.analyzers/rules/xUnit2021)
- **控制时间。** 后台任务用完成信号同步。测试过期、重试等时间逻辑时，若项目使用 `TimeProvider`，可注入 `FakeTimeProvider` 并推进到边界时刻，避免靠固定延时猜测任务是否完成。[Microsoft 时间逻辑测试](https://learn.microsoft.com/en-us/dotnet/core/extensions/timeprovider-testing)
- **验证 HTTP 管道。** ASP.NET Core 的路由、认证或序列化依赖真实中间件时，可用 `WebApplicationFactory<Program>` 创建测试宿主，通过 `CreateClient()` 发请求。仅替换需隔离的外部服务，断言客户端能观察到的状态码、响应头或正文。[ASP.NET Core 集成测试](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests)
- **验证数据库语义。** EF Core 的查询翻译、排序规则、约束和事务，使用与生产相同提供程序及引擎的隔离测试库。禁止用 mock `DbSet` 或 EF Core InMemory 的结果证明这些行为；SQLite 与其他引擎也有方言差异。只测上层业务决策时，可在已有数据访问边界返回预设结果。[EF Core 测试策略](https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy)
