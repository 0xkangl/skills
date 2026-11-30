# 配置、密钥与运行环境

## 1. 加载

运行时从环境或密钥管理器读取环境差异，保留已有项目的配置契约。启动时只校验已启用能力所需的配置；必需值缺失则输出键名并以非零状态退出。客户端构建只接收可公开的值。

## 2. 命名与模板

用 `UPPER_SNAKE_CASE` 命名，相关键按用途分组（如 `JWT_*`、`CACHE_*`、`QUEUE_*`、`SMTP_*`）。布尔值用 `true|false`。同一项目为时长选择一种表示：带单位字符串，或带 `_SECONDS` 后缀的整数。保留已发布配置的格式。下面的 JWT 契约接受 `d`（24 小时），Go 的 `time.ParseDuration` 只支持至 `h`，读取 `7d` 等值须显式处理。

增删改键时，同次更新目标项目的 `.env.example`（[参考模板](.env.example)），按下表的分组与启动优先级写明名称、类型、必填条件、默认值；密钥只留名称或占位值。项目专用键沿用相同格式，规范级键同步维护本表。

## 3. 配置注册表

| 环境变量 | 默认或必填条件 | 含义 |
|---|---|---|
| `APP_ENV` | 必填 | development、staging 或 production；生产采用加固配置 |
| `PORT` | HTTP 服务必需，默认由服务声明 | 主监听端口 |
| `LOG_FORMAT`、`LOG_LEVEL` | 服务默认 json、info | 本地可用 text；级别为 debug/info/warn/error。独立 CLI 的格式默认值见[日志规范](observability.md)。 |
| `METRICS_PORT` | HTTP 服务默认 9090 | 非零为独立监听，0 为主端口 |
| `DATABASE_URL` | 使用数据库时必填 | 按驱动 URI 格式。仅本地示例：`postgres://localhost:5432/db?sslmode=disable`。生产验证对端证书和主机名，libpq 可用可信 CA 和 `sslmode=verify-full`。 |
| `APP_PEPPER` | 派生短期用途密钥时必填 | 256 位随机主密钥（64 位十六进制字符），用途与轮换见 §6 |
| `JWT_SIGNING_KEY` | 签发或本地对称验签时必需 | 独立维护，HS256 至少 256 位随机材料；非对称模式下只有签发方持私钥 |
| `<PURPOSE>_ENCRYPTION_KEY` | 数据库字段加密时必填 | 每个用途独立持久密钥；256 位对称密钥可用 64 个十六进制字符编码 |
| `INTERNAL_TOKEN` | 可选，默认未设置 | 本服务入站令牌，推荐 256 位随机值 |
| `<MODULE>_INTERNAL_TOKEN` | 调用对应受保护服务时必需 | 目标服务的入站 token，如 `BILLING_INTERNAL_TOKEN` |
| `AUTH_ACCESS_TOKEN_TTL`、`AUTH_REFRESH_TOKEN_TTL` | 分别为 15m、30d | 移动/原生及通用有效期 |
| `AUTH_WEB_ACCESS_TOKEN_TTL`、`AUTH_WEB_REFRESH_TOKEN_TTL` | 分别继承实际通用 access 值、独立默认 7d | 仅 Web 平台覆盖 |
| `CACHE_REDIS_URL` | Redis 缓存、会话、限流或幂等启用时必填 | 本地示例 `redis://localhost:6379/0` |
| `CACHE_KEY_PREFIX` | 本地单租户可为空，共享/生产环境必填 | 缓存的项目级前缀 |
| `QUEUE_REDIS_URL` | Redis 队列启用时必填 | 生产者和消费者的独立连接配置，如 `redis://localhost:6379/1` |
| `QUEUE_NAME_PREFIX` | 本地单租户可为空，共享/生产环境必填 | 队列的项目级前缀 |
| `DEFAULT_LOCALE` | 提供本地化响应时必填 | 从已有翻译选择有效 BCP 47 标签，如 en、zh-Hans；匹配规则见 [HTTP](http-constitution.md) |
| `<PROVIDER>_PROVIDER` | 本地/测试默认 stub | 选择各接入的实现，如 `SMS_PROVIDER=twilio` |
| `<PROVIDER>_API_KEY` 等 | 选用需要凭据的真实实现时必填 | 由提供方签发，禁止提交或记录值 |

## 4. 共享基础设施

- 缓存和队列的 URL 独立绑定和校验，各自缺失时不回退到另一项。可以指向不同实例；即使共用 Redis，各自的连接与命名空间约束仍有效。
- 缓存键用 `{projectPrefix}:{modulePrefix}:{logicalKey}`。项目或租户前缀随部署配置，模块前缀是所属模块的代码常量，业务键由代码构造，如 `acme:auth:session:<id>`。队列、topic、pub/sub 同样用两级前缀，可按 broker 习惯用点分隔（`acme.auth.user-registered`）。

## 5. 服务间认证

`/internal/v1` 不对公网开放，收到请求时先验证 `X-Internal-Token` 与本服务的 `INTERNAL_TOKEN`。未配置或为空可启动，但必须不注册受保护路由或拒绝全部请求；启用后缺失或不匹配返回 [2xxx 认证错误](error-codes.md)。调用方按目标读取 `<MODULE>_INTERNAL_TOKEN`，与自身入站 token 分开。按环境生成、轮换并禁止记录。终端用户使用 `Authorization: Bearer`。

## 6. 密钥用途与轮换

- 一次性验证码、短期 opaque token、缓存临时值使用一个 `APP_PEPPER` 派生子密钥。用 HKDF 为每种用途指定不同且稳定的 `info`，如 `otp-pepper`、`email-verification-token`。可短周期轮换，明确在途码和 token 将失效。
- 数据库加密和长期 JWT 签名各用专用密钥，独立于 pepper 并按计划轮换。加密数据需重加密迁移；签名更替可在重叠窗口保留旧验签密钥，用受控的 `kid` 选择。算法决定密钥格式：256 位对称材料可用 `openssl rand -hex 32`，非对称签名生成对应密钥对。
- 长期密钥由密钥管理器维护。应用启动加载、仅在内存使用，禁止写入日志、响应或本地磁盘。

## 7. JWT 有效期

先解析通用配置。收到 `X-Client-Platform: web` 时使用 Web 覆盖；仅修改通用 refresh 有效期不会改变 Web 的 7d 默认值。其他平台沿用通用配置。令牌由专用签名密钥签发。

## 8. 第三方接入

SMS、邮件、支付、对象存储等每项接入有同一接口和可互换的 provider。stub 不产生外部调用，返回确定结果或预设响应，以 info 记录拟调用目标、操作和脱敏参数。只校验所选真实 provider 的凭据。staging 和生产须选真实实现，生产选 stub 必须启动失败。运行本地应用可选 stub；单测仍可在接口边界使用替身。

## 9. 服务端口

`GET /metrics` 的路由与监听位置见 [HTTP 契约](http-constitution.md)，指标和日志字段见[可观测性](observability.md)。

## 10. Go 绑定

`internal/config/config.go` 从环境读取并校验配置，返回类型化 `Config`，密钥读取一次后经依赖注入传递。模块前缀和 HKDF 标签常量留在所属包。[Go 项目结构](golang/go-project.md)
