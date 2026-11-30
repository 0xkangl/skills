# C# 安全

在[通用安全基线](../security.md)上，重点检查反序列化、数据库参数、证书和包审计边界。

- **反序列化。** 禁用 `BinaryFormatter.Deserialize`；binder 或开关无法使其安全，.NET 9 起内置实现抛异常。避开 `SoapFormatter`、`LosFormatter`、`NetDataContractSerializer`、`ObjectStateFormatter`。使用 `System.Text.Json` 等显式契约序列化器；多态反序列化用 `[JsonDerivedType]` 声明允许的类型及判别符，保留对未知判别符的拒绝。禁止按输入的任意 CLR 类型名创建对象。
- **SQL。** EF Core 优先用 LINQ。手写 SQL 时直接向 `FromSql`/`ExecuteSql`（EF Core 7+）传插值表达式，或显式绑定 `DbParameter`。插值先转换为普通 `string` 再传 `FromSqlRaw`/`ExecuteSqlRaw` 会丢失参数边界。列名、排序方向只能从代码中的已知选项映射。
- **HTTPS。** 保持平台证书验证，禁止恒真回调（CA5359）。开发或内网私有 CA 应配置目标环境的受信任证书链。确需自定义回调时限定请求和主机，保留 `SslPolicyErrors.None` 的正常路径，仅对预期主机、证书及明确允许的错误组合设置例外。
- **凭据。** ASP.NET Core 开发环境可用 `dotnet user-secrets` 把值移出项目；其明文存储仅限本地开发。在项目配置 UserSecretsId 时，`WebApplication.CreateBuilder` 在 Development 自动加载，应用通过 `IConfiguration` 读取；环境变量层级键用 `__`。生产用部署环境的密钥存储。

## NuGet 审计

- .NET 8 SDK 起，`PackageReference` 默认在 restore 时审计。检查直接和传递依赖用 `NuGetAuditMode=all`；目标 `net10.0+` 默认 `all`，其他目标默认 `direct`，多目标中任一目标选择 `all` 即覆盖所有目标。NU1901–NU1904 分别为低、中、高、严重，按项目策略阻断高危项。
- .NET 10+ SDK 用 `dotnet package list --vulnerable --include-transitive`；SDK 5.0.200 至 9 先还原，再用 `dotnet list package --vulnerable --include-transitive`。可用 `dotnet nuget why`（SDK 8.0.4xx+）追溯依赖链，优先更新最接近直接引用的上游包。
- NuGet 从 `auditSources` 获取公告，未配置则回落 `packageSources`。NU1900 表示无法获取漏洞信息，NU1905 表示指定的审计源未提供漏洞信息；数据缺失时报告审计覆盖范围。
