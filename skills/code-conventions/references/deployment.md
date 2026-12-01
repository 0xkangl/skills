# Deployment & Release Convention

用户要求接入明确的部署方案时，在目标服务添加所需文件。只讨论平台选择时，先说明取舍。仅指定 Cloudflare 时，先查目标服务是否已采用 Workers 或 Pages，仍无法确定再向用户确认。

## 接入时的文件归属

先找到实际部署单元，核对现有配置、构建入口、产物和目标环境。单服务仓库通常从仓库根执行，多服务仓库按服务定位。首次接入和后续调整都按以下归属增量修改已有文件。

| 内容 | 在目标项目中的位置 |
|---|---|
| 平台配置 | 沿用该服务已有的配置路径和格式。新增时放在服务根目录，Fly.io 用 `fly.toml`，Workers 用 `wrangler.jsonc`，Pages 按 §6.8 配置。发布命令与 CI 使用同一工作目录和配置文件。 |
| 发布命令 | 沿用服务已有的 Makefile 目标、`package.json` scripts 或发布脚本。需要编排多条命令时，把实现放到现有脚本目录（缺省为服务的 `scripts/`），本地与 CI 调用同一入口。 |
| 项目说明 | 将目标环境、命令及其工作目录、凭据来源、验证和回滚写入已有运维文档，缺省用服务的 `docs/deployment.md`。从 README 链接到正文。项目使用 `AGENTS.md` 时，在适用于该服务的指令中保留文档入口和必要约束。[项目文档规范](project-documentation.md#readme-与详细文档) |
| 自动发布 | 项目明确需要自动发布时，复用现有 CI。GitHub Actions 的 workflow 放在仓库根的 `.github/workflows/`，部署步骤切到目标服务并调用其发布入口，按目标环境注入部署凭据（§7）。 |

只要求准备接入时，以本地构建、配置与产物路径核对为验收。创建云资源、写入远程密钥或实际发布按 §2 的授权范围执行。

## 1. Design Principles

- **构建物不可变**：一次构建出的镜像 / bundle 原样晋级 staging → production，不为不同环境重新构建。环境差异只来自配置。
- **配置与代码分离**：变量怎么命名、是否必填由 [configuration.md](./configuration.md) 规定；本文只规定「哪一类配置落在平台的哪个位置」。
- **单一部署入口**：部署只经 CLI，本地与 CI 跑同一条命令。**禁止在平台面板手改生产配置**——面板改动不可 review、不可复现、不进版本历史，且与仓库里的配置文件长期不一致。
- **可回滚**：发版前就要能回答「回滚到哪个版本、用哪条命令」。天然不可回滚的变更（数据迁移、破坏性契约）必须拆成多次可前滚的发布。
- **前置检查是阻断项**：lint / 测试 / 漏洞扫描未全绿不发版。
- **密钥永不入仓**：仓库里只出现密钥的**名字**（`.env.example`），不出现值。

## 2. Prerequisites — 发版前要备齐的资料

首次上线前按实际使用的资源备齐。缺少必要资料时暂停依赖它的部署步骤，继续已授权的本地构建、只读检查和方案准备；未使用的数据库、自定义域名等不构成阻塞。

### 操作范围与授权

- 对任务相关的服务器和平台执行只读检查时，核对账号、项目和环境，避免输出密钥或无关项目数据。
- 状态变更前说明具体操作、目标资源、配置或数据影响、恢复方式及对其他项目的影响。已有明确授权覆盖时按依赖顺序执行并逐步验证，不为每一步重复确认；平台或 CI 的权限门禁仍须满足。
- 准备发布不自动授权创建付费资源、修改共享 DNS、删除数据或发布生产版本；这些行为是否属于原任务，需要结合用户明确范围判断。
- 出现新重大风险或验证失败时，暂停后续变更并说明；仅执行原授权和适用预案覆盖的恢复操作，不因“必须回滚”擅自扩大数据或资源变更范围。

### 资料清单

| 资料 | 从哪拿 | 存到哪 | 入仓 |
|---|---|---|---|
| 平台账号 + 组织/团队 + 付费方式 | 平台控制台 | 团队密码管理器 | 否 |
| 部署 CLI | `brew install flyctl` / `npm i -D wrangler` | 本地 + CI 镜像 | 版本入仓（依赖清单 / `make tools-check`） |
| 本地登录态 | `flyctl auth login` / `wrangler login` | 本地 keychain | 否 |
| CI 部署 token（最小权限、可撤销） | 平台生成（§5.1 / §6.2） | CI secret | 否 |
| 应用 / 项目标识与环境 | 项目与平台 | 服务的平台配置或发布入口。Fly 各环境使用独立配置，Workers 用顶层配置及所需命名环境，Pages 使用项目及其生产／预览环境 | **是** |
| Cloudflare Account ID | 平台 | GitHub Actions Variable，其他场景按 §6.2 | 按实际来源 |
| 域名与 DNS 管理权 | 注册商 / DNS 服务商 | 平台域名绑定 | 否 |
| 数据库 / 缓存实例与连接串 | 托管服务控制台 | 平台 secret | 否（名字入 `.env.example`） |
| 运行时密钥（JWT 签名密钥、pepper、第三方 key） | 256 位对称密钥用 `openssl rand -hex 32`，非对称算法生成对应密钥对，第三方 key 由提供方签发 | 平台 secret | 否（名字入 `.env.example`） |
| 非敏感运行时配置清单 | [configuration.md](./configuration.md) §3 | 平台配置文件的 `[env]` / `vars` | **是** |
| 日志 / 指标去向 | 平台自带或外部服务 | 配置文件（接入密钥走 secret） | 去向入仓 |
| 回滚预案与责任人 | 项目决定 | 服务对应的部署文档 | **是** |

**准备顺序**：账号与付费 → 安装并登录 CLI → 创建 app / project（**先不部署**）→ 准备外部依赖（DB / KV / 队列）→ 灌密钥 → 首次部署 → 绑定域名与 TLS → 配置日志与告警。

## 3. 配置归属：配置文件 `[env]` vs 平台 secret

每个运行时变量按三问归位：

1. **值敏感吗**（泄露即事故）？→ secret。
2. **启动后基本不变、且随代码一起 review 更有价值吗**？→ 平台配置文件。
3. **值随环境变化吗**？→ 放在对应环境的配置文件或环境段，密钥在该环境单独设置。

| 分类 | 判据 | Fly.io | Cloudflare | 典型 key |
|---|---|---|---|---|
| 非敏感 · 稳定 | 不敏感 + 启动后通常不改 | `fly.toml` 的 `[env]` | `wrangler.jsonc` 的 `vars` | `APP_ENV`、`PORT`、`LOG_LEVEL`、`LOG_FORMAT`、`METRICS_PORT`、`DEFAULT_LOCALE`、`CACHE_KEY_PREFIX`、feature flag |
| 运行时密钥 | 服务运行时读取的敏感值 | `flyctl secrets set` | Workers 用 `wrangler secret put`，Pages Functions 用 `wrangler pages secret put` | `DATABASE_URL`、`CACHE_REDIS_URL`、`QUEUE_REDIS_URL`、`JWT_SIGNING_KEY`、`APP_PEPPER`、`INTERNAL_TOKEN`、`<MODULE>_INTERNAL_TOKEN`、第三方 API key |
| 本地开发 | 只在本机生效 | 服务使用的本地环境文件，如 `.env` | 随 Wrangler 配置放置的 `.dev.vars` 或项目已有的 `.env`（见 §6.6） | 上述两类的本地值 |

**规则：**

- **同一个 key 不得同时出现在配置文件与 secret 中**。按环境只保留一个配置来源。
- **生效方式不同**：改 `[env]` / `vars` 必须重新 `deploy` 才生效；`flyctl secrets set` 默认触发滚动重启（`--stage` 可暂存，随下次 deploy 生效），Workers 的 `wrangler secret put` 会创建并部署新版本；分阶段发布用 `wrangler versions secret put` 后再部署。
- 服务读取的运行时密钥在该服务的 `.env.example` 中只列名称或占位值（[配置规范](configuration.md) §2）。部署 CLI 使用本地登录态或按环境注入的 CI token，部署文档记录认证方式和所需键名。前端构建仅接收可公开的值。
- 变量名、是否必填、默认值一律以 [configuration.md](./configuration.md) §3 为准，平台配置文件里不重新定义语义。
- 平台配置文件（`fly.toml` / `wrangler.jsonc`）**入仓并参与 code review**；它属于契约的一部分，不是本地草稿。

## 4. Release Flow — 平台无关的执行顺序

```
1 前置检查 → 2 版本标记 → 3 构建 → 4 迁移(expand) → 5 部署 → 6 验证 → 7 记录 / 回滚
```

1. **前置检查**：工作树干净（脏树部署等于版本号说谎）；`make release-check`（lint + 漏洞扫描 + 测试）全绿；契约变更已按 spec 落地；`.env.example` 与代码实际读取的变量同步；**新增/变更的配置与密钥已在目标环境设好**——先设配置、后部署，否则新代码启动即 fail-fast。
2. **版本标记**：版本号、commit、构建时间进构建参数，运行实例要能回显自己的版本。这是第 6 步验证与回滚定位的前提。
3. **构建**：容器化模块见 [docker.md](./docker.md)。产物一次构建、多环境复用，不在 production 重新 build。
4. **迁移**：**先跑向后兼容的 expand 迁移，再部署新代码**；破坏性变更（删列、改名）拆成两次发布，见 [db-migrations.md](./db-migrations.md)。迁移与部署绝不合成一个不可分动作。
5. **部署**：staging 先行并观察，再 production。多模块按依赖顺序发：**提供契约的一端先上**（通常 server → web → client）。
6. **验证**（**退出码 0 不算生效证据**）：
   - 健康端点返回 200；
   - 实例回显的版本号 == 本次发布的版本（证明新版本真的在跑，而不是旧实例还没换）；
   - 关键路径 smoke（登录 / 下单 / 首屏）实测通过；
   - 观察窗（≥5 分钟）内错误率、延迟、重启次数无异常，日志无新的 error 级条目，见 [observability.md](./observability.md)。
   - 任一项不过 → 停止后续发布，按已授权且适用的预案恢复；回滚不安全或超出授权时保留现场并报告所需决策，不盲目回滚数据。
7. **记录**：把版本、内容、验证结果写进项目的进度/变更记录。

**回滚三条路径：**

- **代码**：重新部署上一个已知良好的构建物（见 §5.7 / §6.7）。
- **配置**：改回配置文件或 secret，再走一次部署。
- **数据库**：**不回滚迁移**，前滚修复（[db-migrations.md](./db-migrations.md)）。正因如此，第 4 步的向后兼容是回滚能力的前提——旧代码必须能在新 schema 上正常跑。

## 5. 方案 A：Fly.io（容器化长驻服务）

### 5.1 准备

- 从服务的实际构建上下文核对 Dockerfile 或镜像、监听端口和已有健康路由，再填写相应配置。已有 Fly app 和配置时直接沿用，首次创建资源适用 §5.2。[Fly 应用配置](https://docs.fly.io/reference/configuration)
- Fly 账号与组织，`flyctl auth login`。
- app 名（建议与仓库名一致，如 `acme-server`；staging 用 `acme-server-staging`）、`primary_region`。
- CI 部署 token：`flyctl tokens create deploy --app <app>` → 存为 CI secret `FLY_API_TOKEN`。**不要用账号级个人 token 做 CI 部署**，deploy token 只能部署这一个 app，泄露面最小。
- 按模块实际用途先备齐外部依赖及连接串：数据库用 `DATABASE_URL`，缓存 Redis 用 `CACHE_REDIS_URL`，队列采用 Redis 时用 `QUEUE_REDIS_URL`；缓存与队列连接独立配置。

### 5.2 首次上线顺序

同样遵循 §4 的构建与验证顺序；部署前由构建步骤提供 `RELEASE_IMAGE`（已推送、含版本信息的镜像 digest 引用）。下面只展示单个 app 的配置与部署步骤。

```bash
flyctl launch --no-deploy            # 只生成 fly.toml 与 app，不部署
#  → 编辑 fly.toml：[env]、[http_service]、健康检查、[[vm]]（见 5.3）
flyctl secrets set DATABASE_URL=... JWT_SIGNING_KEY=... --app <app>
flyctl deploy --app <app> --config fly.toml --image "${RELEASE_IMAGE:?先完成构建并记录镜像digest}"
flyctl status --app <app>            # 确认机器起来、版本号正确
flyctl certs add app.example.com --app <app>   # 绑域名（DNS 按提示配）
```

### 5.3 `fly.toml` 骨架

`[env]` 只放非敏感、启动后通常不改的配置（§3）：

```toml
app            = "acme-server"
primary_region = "sjc"

[build]
  dockerfile = "Dockerfile"

# 非敏感、启动后通常不改的运行时配置；改这里必须重新 deploy 才生效
# 敏感项（DATABASE_URL / JWT_SIGNING_KEY 等）一律走 flyctl secrets，不写在此
[env]
  APP_ENV        = "production"
  PORT           = "8080"
  LOG_LEVEL      = "info"
  LOG_FORMAT     = "json"
  METRICS_PORT   = "9090"
  DEFAULT_LOCALE = "en"

[http_service]
  internal_port       = 8080          # 必须与 PORT 一致
  force_https         = true
  auto_stop_machines  = "suspend"     # 低流量自动挂起；常驻服务设 "off"
  auto_start_machines = true
  min_machines_running = 1            # 生产至少 1，避免冷启动打到用户

  [[http_service.checks]]
    interval = "30s"
    timeout  = "3s"
    method   = "GET"
    path     = "/health"

[[vm]]
  size = "shared-cpu-1x"
  memory = "512mb"
```

### 5.4 例行发版

§4 第 3 步只构建并推送一次，记录不可变镜像引用 `RELEASE_IMAGE`（如 `registry.fly.io/<app>@sha256:<digest>`）；版本号与构建时间在此时写入镜像。staging 与 production 均部署这个引用，不在晋级时重新构建。目标 app 的部署凭据须能拉取该镜像。

```bash
make release-check                                   # lint + 漏洞扫描 + 测试
flyctl deploy --app <staging-app> --config fly.staging.toml \
  --image "${RELEASE_IMAGE:?先完成构建并记录镜像digest}"
# 完成 §4 的 staging 验证与适用门禁后，部署同一镜像到 production
flyctl deploy --app <production-app> --config fly.toml --image "$RELEASE_IMAGE"
flyctl status --app <production-app>                  # 验证版本与实例状态
flyctl logs --app <production-app>                    # 观察窗内盯错误
```

`--image` 使用预构建镜像，见 [fly deploy 官方参数](https://fly.io/docs/flyctl/deploy/)。§5.6 的两份配置分别持有环境差异，镜像引用保持一致。两环境的步骤分别使用对应 app 的部署 token；CI 按环境注入 `FLY_API_TOKEN`，不复用单 app token 跨 app 部署。

### 5.5 密钥

```bash
flyctl secrets set KEY=value --app <app>     # 设置并滚动重启
flyctl secrets set KEY=value --stage --app <app>   # 只暂存，随下次 deploy 生效（批量改用）
flyctl secrets list --app <app>              # 只列名字与摘要，永远看不到值
flyctl secrets unset KEY --app <app>
```

批量变更用 `--stage` 全部暂存后一次 `deploy`，避免每设一个就重启一轮。

### 5.6 多环境

一个环境一个 app、一份配置文件：`fly.toml`（production）、`fly.staging.toml`（staging）。用 `--config` 切换，**不要靠改同一个文件切环境**——那会让「当前部署的是哪份配置」无从判断。

### 5.7 回滚与排查

```bash
flyctl releases --app <app>          # 找上一个已知良好的版本，对照发布记录取得镜像 digest
flyctl deploy --app <app> --config <target-config> --image <known-good-image-digest>   # 重放已验证的镜像
flyctl status --app <app>            # 确认回滚后的版本号
flyctl ssh console --app <app>       # 进实例排查
```

按记录的镜像 digest 和环境配置复核回滚目标。

## 6. 方案 B：Cloudflare Workers / Pages（wrangler + API Token）

### 6.1 为什么不用面板的 Git 集成

在 GitHub 托管且需要自动发布时，让 GitHub Actions 调用项目已有的 Wrangler 发布入口。构建配置和触发条件随 workflow 入仓，避免与平台托管的 Git 集成重复发布。

将部署命令、目标、触发条件和非敏感配置纳入版本控制，本地与 CI 使用相同 CLI 和最小权限 token。Workers 使用 `wrangler deploy`，Pages 使用 `wrangler pages deploy`。

### 6.2 准备

- Cloudflare 账号、**Account ID**（面板可查，属于非敏感标识；GitHub Actions 中存入 Variables，其他场景可写进 `wrangler.jsonc` 或 CI 变量）。
- 自定义域所在的 **Zone**（如果要绑域名）。
- **API Token**：用 “Edit Cloudflare Workers” 模板，或自定义最小权限：
  - Account → **Workers Scripts: Edit**（部署 Workers 时）
  - Account → Workers KV Storage / D1 / R2 / Queues: 相应权限（仅在操作实际资源时按需授予）
  - Account → Cloudflare Pages: Edit（部署 Pages 时）
  - Zone → **Workers Routes: Edit** + Zone: Read（绑自定义域时）
  - 限定到具体 Account / Zone，不要给 “All accounts”。
- GitHub Actions 配置：在仓库的 **Settings → Secrets and variables → Actions** 中，将 `CLOUDFLARE_API_TOKEN` 存入 **Secrets**，将 `CLOUDFLARE_ACCOUNT_ID` 存入 **Variables**；按环境隔离时可使用对应 GitHub Environment 的 secrets / variables，并在部署 job 中指定该 environment。
- workflow 通过 `secrets.CLOUDFLARE_API_TOKEN` 和 `vars.CLOUDFLARE_ACCOUNT_ID` 分别映射到同名 `env` 环境变量（见 §7）。wrangler 读取这两个环境变量完成非交互认证，CI 无需 `wrangler login`。这些是部署凭据与账号配置，不是 Worker 的运行时 `vars` 或 secrets。
- 本地通过环境变量提供 token 与 Account ID；token 可存放在未纳管的本地配置中，**绝不入仓**。
- token 轮换：泄露或成员离职即在面板 Roll/Delete，仓库无需改动。

### 6.3 Workers 首次上线顺序

以下 `wrangler` 表示项目锁定的 CLI。通过 npm script 或 `npm exec --offline -- wrangler …` 运行已安装的本地版本。

```bash
npm i -D wrangler
#  → 写 wrangler.jsonc（见 6.4）
wrangler kv namespace create CACHE          # 按需创建绑定资源，把返回的 id 写进配置
wrangler secret put JWT_SIGNING_KEY         # 交互输入，值不进 shell 历史
wrangler deploy --dry-run --outdir dist     # 预检：只构建不发布
wrangler deploy ./dist/index.js --no-bundle # 使用此次预检的产物；入口按实际输出调整
wrangler tail                               # 观察窗内盯日志
```

### 6.4 `wrangler.jsonc` 骨架

以下示例适用于有脚本入口的 Worker。按实际入口、框架适配器或静态资源目录、已验证的兼容日期及所用绑定填写配置。`vars` 只放非敏感值（§3）。[Wrangler 配置](https://developers.cloudflare.com/workers/wrangler/configuration/)

```jsonc
{
  "name": "acme-web",
  "main": "src/index.ts",
  // 固定运行时行为，避免平台默认值随时间漂移
  "compatibility_date": "2026-01-01",
  "observability": { "enabled": true },

  // 非敏感、启动后通常不改的配置；改这里必须重新 deploy 才生效
  // 敏感项走 `wrangler secret put`，不写在 vars 里（vars 明文入仓且面板可见）
  "vars": {
    "APP_ENV": "production",
    "LOG_LEVEL": "info",
    "DEFAULT_LOCALE": "en"
  },

  "env": {
    "staging": {
      "name": "acme-web-staging",
      "vars": { "APP_ENV": "staging", "LOG_LEVEL": "debug", "DEFAULT_LOCALE": "en" }
    }
  }
}
```

命名环境分别声明完整的 `vars` 与所需 bindings；顶层这些键不会被继承。[Wrangler 环境](https://developers.cloudflare.com/workers/wrangler/environments/)

### 6.5 例行发版

下面适用于 §6.4 的普通 Worker（入口 `src/index.ts`），不含自定义 build 命令或框架适配器。只生成一次 bundle，并保存整个输出目录及其校验摘要；晋级时复用该目录，不改源码、不重新 bundle。环境差异通过运行时 `vars` / bindings / secrets 提供。

```bash
make check                                   # lint + 测试
wrangler deploy --dry-run --outdir dist/worker # 只构建一次，不上传
wrangler deploy ./dist/worker/index.js --no-bundle --env staging
# 完成 §4 的 staging 验证、产物摘要核对及适用门禁后再晋级
wrangler deploy ./dist/worker/index.js --no-bundle
wrangler deployments list                    # 确认当前活跃版本
```

入口名以实际输出为准，`--dry-run` / `--outdir` / `--no-bundle` 见 [Wrangler 官方参数](https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy)。使用自定义 build、Vite 或其他框架时，沿用项目的产物部署入口并核对实际构建行为；不要直接套用本例的路径，也不要在 production 重新执行构建。

### 6.6 密钥

```bash
wrangler secret put KEY                 # 交互输入（推荐）
wrangler secret put KEY --env staging   # 每个环境各设一份
wrangler secret list                    # 只列名字
wrangler secret delete KEY
```

本地运行时密钥沿用项目选用的 `.dev.vars` 或 `.env`，与 Wrangler 配置同目录。接入 Wrangler 时在作用于该服务的 `.gitignore` 中忽略 `.wrangler/` 和本地密钥文件（使用 `.dev.vars` 时覆盖 `.dev.vars`、`.dev.vars.*`）。填写真实值前，按实际路径运行 `git check-ignore -v -- .dev.vars` 和 `git ls-files -- .dev.vars`，确认忽略规则命中且文件未被跟踪。[本地密钥配置](https://developers.cloudflare.com/workers/configuration/secrets/#local-development-with-secrets)

### 6.7 回滚

```bash
wrangler deployments list      # 找上一个已知良好的 version id
wrangler rollback [<version-id>]
```

### 6.8 Pages（发布 Web 构建产物）

部署已构建的静态产物，输出目录以项目实际构建结果为准。采用 Wrangler 文件管理 Pages 配置时，将 `pages_build_output_dir` 指向该目录。已有 Pages 项目先核对线上配置。[Pages 配置](https://developers.cloudflare.com/pages/functions/wrangler-configuration/) · [上传构建产物](https://developers.cloudflare.com/pages/get-started/direct-upload/)

```bash
wrangler pages deploy ./dist --project-name=acme-web
wrangler pages secret put UPSTREAM_API_KEY --project-name=acme-web  # 仅在 Pages Functions 使用该密钥时
```

Pages 同样只用 CLI + API token：项目在面板创建一次（或 `wrangler pages project create`），此后所有部署与变量设置都走命令行，不接 Git 集成。

## 7. CI 集成

使用 GitHub 托管且需要自动部署或发布的项目，应在 `.github/workflows/` 配置对应 workflow，明确触发条件、目标环境、凭据来源、执行顺序及验证方式，并在部署／发布文档中说明。已有 workflow 优先维护；发布方式尚未确定时，待确定后再生成，不预填发布流程。

部署 workflow 的基本顺序：拉代码 → 跑检查与构建 → 用 token 部署 → 部署后验证。凭据来自仓库 secret，命令与本地完全一致。仅运行检查的 CI 见[仓库工作流规范](repository-workflow.md#github-actions-持续集成)。

```yaml
# 例：billing 的发布脚本读取指定镜像和目标环境
- name: Deploy billing
  working-directory: services/billing
  run: bash scripts/release.sh production
  env:
    FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN }}
    RELEASE_IMAGE: ${{ needs.build.outputs.image }}
```

```yaml
# 例：web 的包脚本用锁定的 Wrangler 发布已验证的 Worker 产物
- name: Deploy web
  working-directory: apps/web
  run: npm run deploy:production
  env:
    CLOUDFLARE_API_TOKEN:  ${{ secrets.CLOUDFLARE_API_TOKEN }}
    CLOUDFLARE_ACCOUNT_ID: ${{ vars.CLOUDFLARE_ACCOUNT_ID }}
```

示例假设两个服务已有上述发布入口，工作目录、命令和参数按实际项目替换。完整 workflow 先完成检出、工具链与依赖安装、检查、一次构建、staging 验证及 production 门禁。`needs.build.outputs.image` 是构建任务输出的镜像 digest 引用，Fly 脚本按 §5.4 发布该镜像。Worker 的包脚本按 §6.5 发布已恢复并核对摘要的产物。GitHub Actions 的非敏感配置通过 `vars` 读取，凭据通过 `secrets` 读取，再映射到部署步骤的 `env`。[GitHub Variables](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables) · [GitHub Secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) · [Cloudflare GitHub Actions 部署说明](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)

- 生产部署只从受保护分支/tag 触发，并遵循项目配置的审批门禁；用户已授权不代表可以绕过门禁，门禁已满足也不要求额外发明一轮对话确认。
- CI 日志绝不回显密钥值；只打印 key 名与部署结果。
- token 只授予目标环境所需的最小权限（§5.1 / §6.2）。
