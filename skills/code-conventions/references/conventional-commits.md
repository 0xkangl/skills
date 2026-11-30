# 提交信息

格式为 `type(scope): subject`，按需空一行补正文或 footer。scope 按项目约定填写；破坏性变更在冒号前加 `!` 或用 `BREAKING CHANGE: 描述` footer。操作权限见[仓库工作流](repository-workflow.md)。[Conventional Commits 1.0](https://www.conventionalcommits.org/en/v1.0.0/)

| type | 用途 | type | 用途 |
|---|---|---|---|
| feat | 新功能 | fix | 修复缺陷 |
| docs | 文档 | spec | 仅规格变更 |
| style | 仅格式 | refactor | 重构 |
| perf | 性能 | test | 测试 |
| build | 构建或外部依赖 | ci | CI 配置 |
| chore | 不涉及源码或测试的维护 | revert | 撤销既有提交 |

主题点明模块和改变的行为，≤72 字符、末尾无句号。原因或影响写不下就放正文。语言、适用的祈使语气、署名及共同作者遵循项目与用户约定，署名须真实。

```text
fix(notifier): return a non-zero exit code when push fails

Let the caller report delivery failure.
Fixes #123
```
