# C# 安全

本篇补充[通用安全基线](../security.md)，列出 .NET 中容易误用的 API 和对应做法。

| 边界 | 规则 |
|---|---|
| 反序列化 | 禁用 `BinaryFormatter.Deserialize`——即使输入看似可信也不安全，自定义 binder 或配置开关无法使其安全；.NET 9 起内置实现直接抛异常。同样避开 `SoapFormatter`、`LosFormatter`、`NetDataContractSerializer`、`ObjectStateFormatter`。迁移到 `System.Text.Json` 等支持显式数据契约的序列化器；多态输入用 `[JsonDerivedType]` 显式声明允许的派生类型与判别符，未声明类型默认抛异常，禁止按输入提供的任意 CLR 类型名实例化对象。 |
| SQL | EF Core 优先用 LINQ。需手写 SQL 时，用参数化 API 或显式 `DbParameter`：把插值表达式直接传给 `FromSql`/`ExecuteSql`（EF Core 7+），插值值会被包装为 `DbParameter`；先插值为普通 `string` 再传 `FromSqlRaw`/`ExecuteSqlRaw` 会丢失参数边界，构成注入面。列名、排序方向等无法绑定为值参数，确需动态拼接时只从代码中的已知选项映射，绝不透传用户输入。 |
| HTTPS | 保留平台证书验证，禁止用始终返回 `true` 的回调绕过验证（CA5359）。确需自定义验证时只作用于特定请求与主机：先接受 `SslPolicyErrors.None`，再对预期主机校验预期证书。开发或内网环境需要私有证书时，为目标环境配置受信任的证书链。 |
| 凭据 | ASP.NET Core 本地开发用 `dotnet user-secrets` 将凭据移出项目目录；它以明文存放，不是可信存储，禁止用于生产。`WebApplication.CreateBuilder` 在 Development 环境自动加载 user-secrets，经 `IConfiguration` 读取（环境变量层级键用 `__` 分隔）。生产凭据由部署环境的机密存储提供。 |
| NuGet 依赖 | 检查直接和传递依赖。`PackageReference` 项目还原时自动执行 NuGet Audit（.NET 8 SDK 起）：`NuGetAuditMode` 在目标 `net10.0+` 时默认 `all`，更低目标默认 `direct`，需要覆盖传递依赖时显式设 `all`；NU1901–NU1904 对应低/中/高/严重漏洞，按项目策略将高危设为错误。按需列出受影响包：.NET 10+ SDK 用 `dotnet package list --vulnerable --include-transitive`，SDK 5.0.200 至 9 先还原，再用 `dotnet list package --vulnerable --include-transitive`。修复传递依赖漏洞时优先升级最接近直接引用的上游包，用 `dotnet nuget why` 定位引入路径。审计结果依赖可访问的漏洞数据源（`auditSources`，缺省回落 `packageSources`），离线或源不可达时审计不完整（NU1900/NU1905）。 |
