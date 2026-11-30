# C# 安全

本篇补充[通用安全基线](../security.md)，列出 .NET 中容易误用的 API 和对应做法。

| 边界 | 规则 |
|---|---|
| 反序列化 | 禁用 `BinaryFormatter.Deserialize`，自定义 binder 也无法使它安全。迁移到 `System.Text.Json` 等支持显式数据契约的序列化器；多态输入只允许约定的派生类型，禁止按输入提供的任意 CLR 类型名实例化对象。[BinaryFormatter 安全指南](https://learn.microsoft.com/en-us/dotnet/standard/serialization/binaryformatter-security-guide) · [JSON 多态契约](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/polymorphism) |
| SQL | EF Core 优先用 LINQ。需手写 SQL 时，用参数化 API 或显式 `DbParameter`。EF Core 7+ 可将插值表达式直接传给 `FromSql`；先插值为普通 `string` 再传 `FromSqlRaw` 会丢失参数边界。列名、排序方向等无法绑定为值参数，应映射为代码中的已知选项。[EF Core SQL 查询](https://learn.microsoft.com/en-us/ef/core/querying/sql-queries) |
| HTTPS | 保留平台证书验证，禁止用始终返回 `true` 的回调绕过验证。开发或内网环境需要私有证书时，为目标环境配置受信任的证书链。[证书验证 CA5359](https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca5359) |
| 凭据 | ASP.NET Core 本地开发可用 `dotnet user-secrets` 将凭据移出项目目录；它以明文存放。生产凭据由部署环境的机密存储提供。[ASP.NET Core 应用机密](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets) |
| NuGet 依赖 | 检查直接和传递依赖。对支持 NuGet Audit 的 `PackageReference` 项目，需要在还原时覆盖两者可设 `NuGetAuditMode=all`。按需列出受影响包：.NET 10+ SDK 用 `dotnet package list --vulnerable --include-transitive`，SDK 5.0.200 至 9 先还原，再用 `dotnet list package --vulnerable --include-transitive`。审计结果依赖可访问的漏洞数据源。[NuGet Audit](https://learn.microsoft.com/en-us/nuget/concepts/auditing-packages) · [CLI 版本差异](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-package-list) |
