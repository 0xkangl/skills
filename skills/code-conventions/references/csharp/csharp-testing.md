# C# 测试

测试分层、AAA 和替身边界沿用[通用测试规范](../testing.md)。使用项目已有的 MSTest、NUnit 或 xUnit 及其断言库。

- **保持单元测试快而隔离。** 单元测试毫秒级完成、可独立重复运行、自动判定结果，不依赖文件系统或数据库等外部因素；覆盖率数字本身不证明质量，不为凑指标写无断言价值的测试。测试名描述行为（`方法_预期结果_条件`），断言类型化属性而不用 `ToString()` 输出。
- **参数化同一条规则。** 以解析器为例，空串、非法输入和越界值若都应返回失败，可共享一条参数化测试；成功解析另测返回值。xUnit 用 `[Fact]` 表达单一场景，用 `[Theory]` 搭配 `[InlineData]` 或 `[MemberData]` 表达多组数据。测试数据只保留会影响该行为的字段。
- **观察异步结果。** 异步测试返回 `Task`。等待被测任务，也等待异步断言，例如 xUnit 的 `await Assert.ThrowsAsync<FormatException>(() => ParseAsync(input));`——漏掉后一个 `await` 时框架收不到断言结果，本应失败的用例会假绿（xUnit 分析器 xUnit2021 即检查此项）。异步测试内不用 `Thread.Sleep` 等待，用完成信号、带超时的等待或轮询。
- **控制时间。** 后台任务用完成信号同步。测试过期、重试、定时器等时间逻辑时，若项目使用 `TimeProvider`，注入 `Microsoft.Extensions.TimeProvider.Testing` 包的 `FakeTimeProvider`，用 `Advance` 推进到边界时刻并等待被测任务完成，避免靠固定延时猜测任务是否完成。
- **验证 HTTP 管道。** ASP.NET Core 的路由、认证或序列化依赖真实中间件时，测试项目引用 `Microsoft.AspNetCore.Mvc.Testing` 包并使用 Web SDK，用 `WebApplicationFactory<Program>` 创建测试宿主，通过 `CreateClient()` 发请求。仅替换需隔离的外部服务，断言客户端能观察到的状态码、响应头或正文。集成测试只覆盖最重要的基础设施场景，能用单元测试验证的行为交给单元测试；单元测试与集成测试分项目存放。
- **验证数据库语义。** EF Core 的查询翻译、排序规则、约束和事务，使用与生产相同提供程序及引擎的隔离测试库（可用 Testcontainers 管理容器化数据库的生命周期）。禁止用 mock `DbSet` 或 EF Core InMemory 的结果证明这些行为；SQLite 与其他引擎也有方言差异（如大小写比较默认行为不同），不能替生产引擎作证。只测上层业务决策时，可在已有数据访问边界（如 repository 层）返回预设结果。
