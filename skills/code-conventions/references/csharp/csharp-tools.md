# C# 工具链

以下适用于 SDK 风格的 .NET 项目。执行命令前，从仓库根目录核对 `dotnet --info`、`global.json`、项目文件和已有 CI 命令；传统 .NET Framework 项目沿用其构建入口。

| 决策 | 项目中的做法 |
|---|---|
| 选择 SDK | 需要开发机与 CI 采用一致工具链时，在 `global.json` 指定 SDK 版本及允许的 `rollForward` 范围，并确保环境已安装可匹配的 SDK。[SDK 选择规则](https://learn.microsoft.com/en-us/dotnet/core/tools/global-json) |
| 选择 C# 版本 | `TargetFramework`（TFM）决定目标 API 和默认 C# 语言版本。优先使用该默认值，避免 `LangVersion=latest` 让同一项目因机器上的编译器不同而表现不同。多目标项目分别构建各 TFM。[语言版本配置](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/configure-language-version) |
| 执行风格与质量检查 | 在 `.editorconfig` 按规则 ID 设严重度。SDK 风格项目面向 .NET 5+ 时默认开启代码质量分析；需要构建报告受支持的 IDE 风格规则时，启用 `EnforceCodeStyleInBuild` 并将相关规则设为 warning 或 error。检查格式用 `dotnet format --verify-no-changes`（.NET 6 SDK 起内置）。[构建属性](https://learn.microsoft.com/en-us/dotnet/core/project-sdk/msbuild-props#enforcecodestyleinbuild) · [格式检查](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-format) |
| 验证改动 | 对仓库实际的解决方案或项目执行 `dotnet build` 和 `dotnet test`。流水线分步运行时，先成功 restore 再用 `--no-restore`；复用构建结果跑测试时，确保配置和目标框架一致。确认预期测试被发现并执行。[构建](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-build) · [测试](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test) |

NuGet 漏洞审计见 [C# 安全](csharp-security.md)。
