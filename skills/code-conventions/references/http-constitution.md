# HTTP API 契约

新服务采用以下约定。已有服务保留已发布的字段、状态与行为，需要破坏兼容性时走版本迁移。业务码、平台请求头与令牌是本项目约定。

## 1. 路由与兼容性

| 接口面 | 调用方 | 认证 |
|---|---|---|
| `/api/v1` | Web 或移动端，如 `GET /api/v1/users` | 受保护端点使用用户 Bearer JWT |
| `/admin/v1` | 管理员与运营 | 用户 Bearer JWT，并检查管理权限 |
| `/internal/v1` | 服务间调用 | `X-Internal-Token`，与接收服务的 `INTERNAL_TOKEN` 比对；见[配置](configuration.md) |

业务路由按 `/{surface}/{version}/{resource}` 组织。`/health`、`/metrics`、`/webhooks` 独立于业务前缀。同版本可增加可选请求字段或客户端可忽略的响应字段；新增必填输入也属破坏性变更；删除字段、改变既有类型或语义要启用新版本（如 `/api/v2`），在迁移期间保留旧版本。

## 2. 方法与状态

| 方法 | 用途 | 协议幂等性 |
|---|---|---|
| GET | 读取 | 是 |
| POST | 创建或执行业务动作 | 无保证 |
| PUT | 按请求表示创建或替换目标资源状态 | 是 |
| PATCH | 按声明的补丁格式部分修改 | 取决于操作，无通用保证 |
| DELETE | 删除 | 是；重试可能返回不同状态码 |

避免 `POST /getUser`、`/updateUser`、`/deleteUser` 一类绕开方法语义的 CRUD 路由。旧接口若用 PUT 实现部分更新，保留其已发布行为，通过新端点或版本迁移。[HTTP 语义](https://www.rfc-editor.org/rfc/rfc9110.html) · [PATCH](https://www.rfc-editor.org/rfc/rfc5789.html)

成功用适合操作的 200、201 或 204；客户端错误常用 400、401、403、404、409、429；服务端错误常用 500、503。204 和对 HEAD 的响应不发送正文。

## 3. 请求与时间

- 普通 JSON 用 UTF-8 和 `application/json`；请求和响应的 JSON 字段名统一用 camelCase；请求只含业务字段，避免额外的 `{"data":{}}` 包装。JSON Merge Patch 使用 `application/merge-patch+json`，对于对象，省略成员表示保留，值为 null 表示移除。其他 PATCH 媒体类型按各自契约处理。[JSON Merge Patch](https://www.rfc-editor.org/rfc/rfc7396.html)
- API 请求和响应中的时间点统一用 UTC ISO 8601、以 Z 结尾，推荐毫秒精度，如 `2026-03-30T20:00:00.123Z`。使用 `createdAt`、`updatedAt`、软删除用 `deletedAt`。禁止无时区本地字符串、混合格式或默认返回数值时间戳。高性能内部接口可在说明理由并约定单位后使用毫秒时间戳。

## 4. 响应

有 JSON 正文的成功响应为 `{"code":0,"message":"ok","data":{}}`。错误使用业务码、安全消息及按契约提供的字段详情，例如 `{"code":1001,"message":"parameter error","details":"email invalid"}`。完整码段及 HTTP 映射见[错误码注册表](error-codes.md)。

## 5. 分页与排序

| 模式 | 请求示例 | 成功信封的 data |
|---|---|---|
| 默认页码 | `?page=1&pageSize=20` | `{"list":[],"pagination":{"page":1,"pageSize":20,"total":0,"hasMore":false}}` |
| 游标 | `?cursor=…&limit=20` | `{"list":[],"nextCursor":null,"hasMore":false}`（末页游标按既有契约表示） |

- 列表端点返回分页结构和 `hasMore`。页码从 1 开始，pageSize 上限为 100，游标 limit 也须设上限；避免深 OFFSET。可用固定顺序或接受白名单内的 `sortBy=createdAt&order=desc`。
- 将筛选、排序、页边界传给 repository，在数据库执行 `LIMIT/OFFSET` 或游标条件加 `LIMIT`。只取本页，判断后续页最多多取一条；`total` 用数据库聚合。禁止在任一应用层先取全量结果再切页。
- 排序必须稳定且有索引，必要时加唯一的第二排序键。按 ID 降序可用 `WHERE id < :lastId ORDER BY id DESC`；按 `created_at DESC, id DESC` 时，游标和比较条件都须包括这两项。

## 6. 数据库字段

表和列用 snake_case，如 `order_items`、`created_at`、`updated_at`。主键默认 `id`（自增或雪花 ID）。页码模式偏移量为 `(page - 1) * pageSize`。分页、排序列建立匹配的索引。

| UTC 时间点存储 | 约定 |
|---|---|
| PostgreSQL | `created_at`、`updated_at` 用 `TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`；默认值仅用于插入，更新时维护 `updated_at`。时间点禁用无时区 timestamp。 |
| MySQL | 用 `DATETIME(3) NOT NULL`，写入前在应用层转换为 UTC（Go 如 `time.Now().UTC()`），连接设 `SET time_zone = '+00:00'`。DATETIME 不记录时区；TIMESTAMP 会随会话时区转换，取值范围按数据库版本核对。 |

数据库与会话统一 UTC，后端产生 UTC 时间，前端按 API 提供的 Z 时间点解析。仅表示营业时间、日历墙上时间等本地业务值时可用 TIME 等对应类型。

## 7. 请求头

- **关联**：每个响应回传 `X-Request-Id`。可接受的客户端 UUID 原样传播；缺失或无效则由服务或网关生成。向下游服务透传，结构化日志的 `traceId` 取同一请求 ID；启用分布式追踪时同时传播 W3C `traceparent`。见[日志规范](observability.md)。
- **用户认证**：`Authorization: Bearer <token>`。
- **客户端标识**：所有 `/api/v1` 请求须带 `X-Client-Platform`（ios、android、web）及 `X-Client-Version`（项目要求三段数字，`^\d+\.\d+\.\d+$`，如 1.2.0）。缺失或非法返回 400 / 1001。`/internal/v1`、`/admin/v1`、探针、指标、webhook 豁免此校验。
- **语言协商**：使用标准 `Accept-Language`，如 `zh-Hans,zh;q=0.9,en;q=0.8`。缺失、无法解析或无匹配项时回落到已配置的 `DEFAULT_LOCALE`，不返回 400。按质量权重和实际随服务发布的翻译集合匹配，选择候选时排除 q=0。记录并使用解析后的内容 locale；支持集取自翻译资源，无需另一环境变量。

| 请求标签 | 本项目的内容 locale |
|---|---|
| zh-Hans 及带该文字子标签的变体；zh-CN、zh-SG | zh-Hans |
| zh-Hant 及带该文字子标签的变体；zh-TW、zh-HK、zh-MO | zh-Hant |
| 仅 zh | 默认中文文字 zh-Hans |
| en 或 en-* | en |

## 8. 幂等写入

仅在已认证写端点且客户端传入 `Idempotency-Key` 时启用；匿名端点、无键请求和 GET/HEAD 走正常流程。键接受任一有效 UUID，推荐小写带连字符的 v7；格式错返回 400 / 4091。

| 同一调用方和操作范围内的状态 | 动作 |
|---|---|
| 首次请求 | 原子占用键并关联请求内容；2xx 时持久化可重放响应。 |
| 同内容已完成 | 重放原状态、可重放响应头和正文，加 `X-Idempotent-Replayed: true`；本次请求的关联头按 §7 设置。 |
| 仍在执行或同键不同内容 | 返回 409 / 4090。 |
| 已确认失败且没有已提交副作用 | 删除占用，允许原键重试。 |
| 业务写入可能成功、响应保存失败 | 从持久化操作结果核实状态再恢复，避免重做已提交写入。 |

## 9. 指标与安全

每个 HTTP 服务记录 QPS、延迟和错误率。`METRICS_PORT=0` 时在主 `PORT` 提供 `GET /metrics`；非零时使用独立监听（默认 9090）。日志与探针例外见[可观测性](observability.md)。对外使用 HTTPS；按[安全基线](security.md)校验输入、防止注入和 XSS，响应只暴露允许公开的字段。
