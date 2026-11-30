# C# 测试

按[通用测试规范](../testing.md)分层、组织 AAA 和选择替身，沿用项目已有的 MSTest、NUnit 或 xUnit。

- **单元测试。** 用毫秒级、可独立重复运行的用例自动判定公开行为，隔离文件系统和数据库。按行为命名（如 `方法_预期结果_条件`），断言类型化属性；只在字符串表现本身属于契约时断言 `ToString()`。覆盖率单独不能证明行为正确。
- **参数化。** xUnit 的 `[Fact]` 测单场景，`[Theory]` 配合 `[InlineData]` 或 `[MemberData]` 检查同一规则的多组输入。数据只留影响结果的字段；例如解析器可共测空串、非法及越界输入，成功场景另验返回值。
- **异步与时间。** 异步测试返回 `Task`，等待被测任务和异步断言，如 `await Assert.ThrowsAsync<FormatException>(() => ParseAsync(input));`（xUnit2021）。用完成信号或有限时的等待/轮询同步后台任务；禁止用 `Thread.Sleep` 猜完成时间。对使用 `TimeProvider` 的过期、重试、定时器逻辑，注入 `Microsoft.Extensions.TimeProvider.Testing` 的 `FakeTimeProvider`，用 `Advance` 推进至边界并等待实际完成。
- **HTTP 集成。** 单元和集成测试分项目。只在路由、认证、序列化等关键基础设施行为需要真实中间件时，通过测试项目的 Web SDK 与 `Microsoft.AspNetCore.Mvc.Testing` 使用 `WebApplicationFactory<Program>`；用 `CreateClient()` 发请求，隔离必要外部服务，断言客户端所见的状态码、响应头和正文。
- **数据库。** 查询翻译、排序规则、约束、事务使用与生产相同提供程序和引擎的隔离测试库，可用 Testcontainers 管理。mock `DbSet`、EF Core InMemory 或不同方言的 SQLite 无法验证生产语义（如大小写比较）。只测上层决策时，在已有 repository 等数据访问边界返回预设结果。
