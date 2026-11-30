## Role
Server application

## Deployment

首次部署前，记录实际平台、目标环境、验证与回滚方式。沿用已有部署文档，否则使用 `docs/deployment.md`；创建后在本节与 README 添加链接。

**仅当项目选用 Fly.io 时**，才采用 [Fly.io 配置示例](./fly.toml.example) 和 Makefile 中对应的发布目标。每个环境使用独立的 app 和配置；非敏感静态配置放在 `[env]`，密钥通过 `flyctl secrets set` 设置，同一个 key 不在两处重复。选用其他平台时，按实际方案维护，不复制示例为生效配置。
