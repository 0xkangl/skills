# C# 工具链

以下适用于 SDK 风格的 .NET 项目。执行命令前，从仓库根目录核对 `dotnet --info`、`global.json`、项目文件和已有 CI 命令；传统 .NET Framework 项目沿用其构建入口。

| 决策 | 项目中的做法 |
|---|---|
| 选择 SDK | 需要开发机与 CI 采用一致工具链时，在仓库根 `global.json` 指定完整 SDK 版本号（如 `10.0.100`，不支持通配符或版本区间）及 `rollForward` 策略（如 `latestFeature` 允许同主次的更高 feature band 与补丁），并确保环境已安装可匹配的 SDK。CLI 从当前工作目录向上查找 `global.json`，在仓库根执行命令。 |
| 选择 C# 版本 | `TargetFramework`（TFM）决定目标 API 和默认 C# 语言版本。优先使用该默认值；确需覆盖时指定具体版本号（如 `13.0`）。禁止 `LangVersion=latest`——它随机器上编译器变化，且可能启用当前运行时不支持的特性；`preview` 仅用于评估，不进生产。多目标项目分别构建各 TFM。 |
| 执行风格与质量检查 | 在 `.editorconfig` 按规则 ID 设严重度。SDK 风格项目面向 .NET 5+ 时默认开启代码质量分析（CAxxxx）；IDE 风格规则（IDExxxx）默认不参与构建，需要构建报告时设 `EnforceCodeStyleInBuild=true` 并将相关规则设为 warning 或 error。检查格式用 `dotnet format --verify-no-changes`（.NET 6 SDK 起内置），存在待格式化文件时以非零码退出；该命令可能还原、编译并运行项目分析器，只对可信代码执行。 |
| 验证改动 | 对仓库实际的解决方案或项目执行 `dotnet build` 和 `dotnet test`，两者默认隐式 restore。流水线分步运行时，先显式 `dotnet restore` 成功再用 `--no-restore`；复用构建结果跑测试时，确保配置和目标框架一致。确认预期测试被发现并执行。`dotnet test` 的选项与行为随测试运行器而变：.NET 10 SDK 起可在 `global.json` 的 `test.runner` 选择 Microsoft.Testing.Platform，默认仍是 VSTest，按项目实际运行器核对命令行参数。 |

NuGet 漏洞审计见 [C# 安全](csharp-security.md)。
