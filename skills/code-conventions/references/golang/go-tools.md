# Go 开发工具

按服务采用的能力提供工具、配置和 Makefile 入口。命令示例中的包路径与配置按项目调整；安装版本需与项目 Go 工具链、CI 和配置格式兼容。

## 1. 工具与安装

| 工具 | 用途与安装来源 |
|---|---|
| [Air](https://github.com/air-verse/air) | 本地热重载，`github.com/air-verse/air` |
| [golangci-lint](https://golangci-lint.run/docs/welcome/install/local/) | 聚合静态检查，优先固定版本的官方二进制，示例配置适用 v2 |
| [goimports](https://pkg.go.dev/golang.org/x/tools/cmd/goimports) | gofmt 格式及导入整理，`golang.org/x/tools/cmd/goimports` |
| [govulncheck](https://pkg.go.dev/golang.org/x/vuln/cmd/govulncheck) | 已知标准库和依赖漏洞及可达性，`golang.org/x/vuln/cmd/govulncheck` |
| [migrate](https://github.com/golang-migrate/migrate) | PostgreSQL 迁移 CLI，`github.com/golang-migrate/migrate/v4/cmd/migrate`，构建加 `-tags postgres` |
| [sqlc](https://sqlc.dev/) | SQL 生成 Go 数据访问代码，`github.com/sqlc-dev/sqlc/cmd/sqlc` |

`make tools` 安装采用的工具；Go CLI 可用 `go install <包路径>@<固定版本>`，或按项目工具依赖方案管理（Go 1.24+ 支持 `go.mod` 的 tool 指令，旧项目可沿用 `tools/tools.go`）。`make tools-check` 对每个必需程序执行 `command -v` 或版本检查，缺失返回非零；打印缺失提示后仍返回成功会使检查失效。

## 2. 服务根目录配置

按需将下列样例与已有配置合并，核对入口、路径和版本。通用 server 脚手架不默认生成 Go 专用文件。

### 2.1 Air

[.air.toml](examples/.air.toml) 从 `./cmd/server` 编译到 `./tmp/main`，用 `build.entrypoint` 指定产物（旧 Air 版本按其支持的 `build.bin`）。监听 Go 与模板扩展，排除 tmp、vendor、bin、tests；重载时发送中断并给 Shutdown 留出延迟，退出清理临时产物。按实际入口、平台和所需关闭时间调整。

### 2.2 golangci-lint

[.golangci.yml](examples/.golangci.yml) 为 v2 配置，`run.timeout: 5m` 限制整次运行。采用显式 linter 集，分类如下：

- 正确性：errcheck、govet、staticcheck、unused、ineffassign、bodyclose、nilnil、errorlint。
- 安全与风格：gosec、gocritic（diagnostic/style，排除 ifElseChain）、misspell（US）、goconst、gocyclo（阈值 15）、unconvert、revive（导出文档、未用参数/接收者、错误分支缩进）。
- 测试文件豁免 errcheck、gosec、goconst、gocritic。按实际路径排除 sqlc 生成包（默认 `internal/db/`），勿用全局禁用代替局部豁免。全局禁用规则需在服务 `docs/specs/` 记录理由。
- 每个 linter 最多报告 50 个问题，同类最多 5 个。formatter 选 goimports；`golangci-lint fmt ./...` 可单独格式化。

### 2.3 SQL 迁移

- 每次用 `migrate create -ext sql -dir db/migrations -seq add_email_index` 生成零填充序号和 snake_case 名的 `.up.sql` / `.down.sql` 对，如 `000002_add_email_index.up.sql`。一致的宽度也让 sqlc 的词典序与 migrate 的数值顺序一致。
- 为可逆变更编写配套本地下行迁移。不可逆数据变更要说明损失与恢复方式；共享环境已用文件保持不变，生产以新迁移前向修复。适合重试的操作可设计为幂等，确保已有对象也符合预期。[生产迁移](../db-migrations.md)
- `DATABASE_URL` 使用驱动支持的 PostgreSQL URI（如本地 `postgres://localhost:5432/dbname?sslmode=disable`）。生产按驱动配置校验服务证书及主机名的 TLS（如 `sslmode=verify-full`）。从已导出的环境或项目明确加载的配置获取；缺失则失败。命令日志避免输出含凭据的 URI。

### 2.4 sqlc

- [sqlc.yaml](examples/sqlc.yaml) 以 PostgreSQL `db/migrations/` 作 schema，`db/queries/` 作输入，输出 pgx/v5 的 `internal/db` 包。文件模式下解析迁移定义，不要求为了生成而在实际数据库上运行迁移。[schema 解析](https://docs.sqlc.dev/en/stable/howto/ddl.html)
- 项目 SQL 查询集中在 `db/queries/`；业务包的 repository 不内嵌临时 SQL。按聚合或表组组织查询文件（如 `users.sql`），用 `-- name: GetUserByID :one` 等注解（`:many`、`:exec`、`:copyfrom` 按用途）以及 `$1`、`$2` 绑定值。分页搭配确定性排序和 LIMIT/OFFSET。SQL 变动后运行 `make sqlc-gen`。
- 项目默认提交生成代码，勿手改；CI 可重新生成核对差异，仅在团队明确选择时改为 CI 生成后消费。业务包的 `repository.go` 调用生成 API，将行映射为模块类型；HTTP / 业务逻辑不依赖生成类型。共享包不授予跨模块写权限；确需隔离再拆生成输出，迁移仍统一排序。[包与事务](go-project.md)
- 样例显式生成 camelCase JSON tag、Querier 接口、单数类型名、空集合和支持类型的可空指针，对应 `emit_json_tags: true`、`json_tags_case_style: camel`、`emit_interface: true`、`emit_exact_table_names: false`、`emit_empty_slices: true`、`emit_pointers_for_null_types: true`。对外响应仍由 HTTP 适配器决定；业务侧只依赖需要的小接口。`emit_prepared_queries: false` 控制 sqlc 代码生成；pgx 自身的语句缓存及 PgBouncer 池化兼容性另按驱动、代理版本和配置核对。[sqlc 配置](https://docs.sqlc.dev/en/stable/reference/config.html) · [pgx 缓存](https://github.com/jackc/pgx/wiki/Automatic-Prepared-Statement-Caching)

## 3. Makefile 入口

目标声明为 `.PHONY`，按所用功能实现；统一使用本地与 CI 可复现的命令。

| 入口 | 行为 |
|---|---|
| `dev` | 运行 air，继承进程环境。项目如用 Compose，可按 `db-up → migrate-up → dev` 启动，`db-down` 停本地库。 |
| `fmt` | `goimports -w .`（提交前整理导入与格式）。 |
| `lint` | `golangci-lint run ./...`；需修复时显式加 `--fix`。 |
| `govulncheck` | `govulncheck ./...`。 |
| `check` / `release-check` | 本地依次做 fmt、lint、govulncheck、单测；发布前做后三者，CI 单独检查已提交格式。 |
| `migrate-up` / `migrate-down` / `migrate-version` | 核对非空 DATABASE_URL；以 `migrate -path db/migrations -database "$DATABASE_URL"` 分别执行 `up`、`down 1`（本地）、`version`。在 Make recipe 中给 shell 的环境变量写作 `$$DATABASE_URL`。 |
| `migrate-create NAME=...` | 核对非空的迁移名，执行 §2.3 的 create；编辑配对迁移。 |
| `sqlc-gen` | `sqlc generate`。典型开发顺序为创建/编辑迁移、本地 migrate-up 验证、更新查询、生成并实现存储适配。 |
| `tools` / `tools-check` | 按 §1 安装及检查。 |
| 测试 | `test`、`test-cover`、`test-integration`、`test-e2e` 见 [Go 测试](go-testing.md)。 |

## 4. CI

PR 运行 lint、govulncheck、单测、集成测试及覆盖率报告；主分支增加 e2e。不得用跳过步骤或 `|| true` 掩盖检查失败。发布或部署前执行 `release-check`。[通用测试与 CI](../testing.md)
