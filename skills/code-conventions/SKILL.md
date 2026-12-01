---
name: code-conventions
description: Use when writing or reviewing code, maintaining project documentation, configuring Git or CI, preparing commits, or deploying services.
---

# 工程规范索引

按改动的职责和技术栈读取对应文档。同一任务可以同时涉及通用规范和语言专项，例如改 React 表单的 API 调用时，分别核对组件状态、TS 边界校验和 HTTP 契约。

1. 遵循宿主权限与指令层级。在允许范围内，用户要求和项目已有契约优先；专项规则细化通用默认值。实质冲突只询问受影响的决策，独立工作继续。
2. 只加载当前任务需要的条目。采用示例前核对模块能力、平台、最低支持版本及现有配置。安装、覆盖、提交或发布须有相应授权。
3. 交付前对照适用规则、示例和可观察结果，运行项目已有的相关检查，说明验证缺口。规约驱动开发沿用项目流程；`agents-scaffold` 项目的入口为根 `AGENTS.md` 与 `WORKFLOW.md`。

## 通用规范

| 涉及的改动 | 阅读 |
|---|---|
| 命名、文件组织、注释、控制复杂度 | [编码风格](references/coding-style.md) |
| 分层、Repository、缓存位置、依赖注入、类型不变量 | [设计模式](references/patterns.md) |
| 输入、密钥、注入、认证授权、依赖审计 | [安全基线](references/security.md) |
| HTTP 方法、响应、分页、排序、时间、语言协商、版本、幂等 | [HTTP API](references/http-constitution.md) |
| API 业务错误码与信封 | [错误码注册表](references/error-codes.md) |
| 环境变量、Redis、跨服务令牌、密钥派生、JWT 有效期、第三方实现、端口 | [配置](references/configuration.md) |
| 请求与响应日志、健康探针、关联 ID、载荷脱敏、CLI 输出、指标 | [可观测性](references/observability.md) |
| TDD、测试分类、替身、断言、覆盖率与 CI | [测试](references/testing.md) |
| 项目指令、README、进度归属与同步 | [项目文档](references/project-documentation.md) |
| 分支、暂存、忽略规则与 CI | [仓库工作流](references/repository-workflow.md) |
| 提交类型、范围、主题及破坏性变更 | [提交信息](references/conventional-commits.md) |
| 构建阶段、缓存、运行用户与镜像凭据 | [Docker](references/docker.md) |
| 服务接入 Fly.io、Cloudflare Workers 或 Pages，部署配置、脚本、文档与凭据的归属，发布验证与回滚 | [部署](references/deployment.md) |
| 迁移锁、前滚、兼容发布与分批回填 | [数据库迁移](references/db-migrations.md) |

## 语言与框架

按列选择任务所需文档。React 项目涉及 JS/TS 语言或工具链时，同时查对应 JS/TS 条目。

| 技术栈 | 风格与模式 | 工具链 | 测试 | 安全 |
|---|---|---|---|---|
| Go | [风格](references/golang/go-style.md) | [工具](references/golang/go-tools.md) | [测试](references/golang/go-testing.md) | [安全](references/golang/go-security.md) |
| Python | [风格](references/python/python-style.md) | [工具](references/python/python-tools.md) | [测试](references/python/python-testing.md) | [安全](references/python/python-security.md) |
| TypeScript / JavaScript（含 JSDoc） | [风格](references/typescript/ts-style.md) | [工具](references/typescript/ts-tools.md) | [测试](references/typescript/ts-testing.md) | [安全](references/typescript/ts-security.md) |
| C# / .NET | [风格](references/csharp/csharp-style.md) | [工具](references/csharp/csharp-tools.md) | [测试](references/csharp/csharp-testing.md) | [安全](references/csharp/csharp-security.md) |
| Rust | [风格](references/rust/rust-style.md) | [工具](references/rust/rust-tools.md) | [测试](references/rust/rust-testing.md) | [安全](references/rust/rust-security.md) |
| React | [风格](references/react/react-style.md) | [工具](references/react/react-tools.md) | [测试](references/react/react-testing.md) | [安全](references/react/react-security.md) |
| Flutter / Dart | [风格](references/flutter/flutter-style.md) | [工具](references/flutter/flutter-tools.md) | [测试](references/flutter/flutter-testing.md) | [安全](references/flutter/flutter-security.md) |

Go 后端另有[模块与事务边界](references/golang/go-project.md)、[错误传播与响应出口](references/golang/go-error-handling.md)、[字段与自定义校验](references/golang/go-validation.md)。采用对应工具时，把所需项合并到已有配置：[Air](references/golang/examples/.air.toml)、[golangci-lint](references/golang/examples/.golangci.yml)、[sqlc](references/golang/examples/sqlc.yaml)。
