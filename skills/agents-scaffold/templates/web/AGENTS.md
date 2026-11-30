## Role
Web application

## Deployment

首次部署前，记录实际平台、目标环境、验证与回滚方式。沿用已有部署文档，否则使用 `docs/deployment.md`；创建后在本节与 README 添加链接。

**仅当项目选用 Cloudflare Workers 时**，才采用 [Workers 配置示例](./wrangler.jsonc.example) 和 Makefile 中对应的发布目标。该示例的顶层为 production，staging 使用独立环境；不要把示例当成已部署的项目。

- 部署使用 `wrangler` CLI；若用 GitHub Actions，通过最小权限 `CLOUDFLARE_API_TOKEN`（Secret）和 `CLOUDFLARE_ACCOUNT_ID`（Variable）调用，不启用托管 Git 集成。
- 非敏感静态配置放在 `vars`，密钥使用 `wrangler secret put`（本地用 `.dev.vars`），不在两处重复同一个 key。选用其他平台时按实际方案维护。
