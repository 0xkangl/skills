# C# 工具链

SDK 风格项目在仓库根核对 `dotnet --info`、`global.json`、项目文件及 CI 命令。传统 .NET Framework 沿用原构建入口。

- **SDK。** CLI 从当前工作目录向上查找 `global.json`。需统一工具链时，在根文件写完整 SDK 版本（如 `10.0.100`）及 `rollForward` 策略；`latestFeature` 可选同主次版本的更高 feature band 和补丁。环境须已安装匹配的 SDK，版本字段不接受范围或通配符。
- **语言版本。** 优先省略 `LangVersion`，由目标框架决定默认语言与可用 API（`net10.0` 对应 C# 14，`net11.0` 对应 C# 15）。确需覆盖时指定目标支持的版本。显式 `default`/ `latest` 随编译器变化，不能用于固定 TFM 默认值；`preview` 仅供评估，包括 C# 15 的内存安全预览。多目标项目分别构建各 TFM。
- **风格与分析。** 用 `.editorconfig` 按规则 ID 配置严重度。面向 .NET 5+ 的 SDK 风格项目默认启用 CA 质量分析。需要构建检查 IDE 风格规则时设 `EnforceCodeStyleInBuild=true`，相关规则升至 warning/error。使用 .NET 6+ SDK 的 `dotnet format --verify-no-changes` 检查待格式化内容（非零退出）；该命令可能还原、编译、运行分析器，仅对可信代码执行。
- **构建与测试。** 对实际项目或解决方案运行 `dotnet build`、`dotnet test`，确认预期用例被发现并执行。两者默认隐式还原；CI 先成功 `dotnet restore` 后可用 `--no-restore`，复用构建产物须匹配配置与 TFM。
- **测试运行器。** 默认 VSTest。.NET 10+ SDK 可用 `global.json` 的 `test.runner` 选择 Microsoft.Testing.Platform（该模式需 MTP 1.7+）；.NET 11+ SDK 的有效 `DOTNET_TEST_RUNNER` 值优先。按实际运行器选择参数。

NuGet 漏洞审计见 [C# 安全](csharp-security.md)。
