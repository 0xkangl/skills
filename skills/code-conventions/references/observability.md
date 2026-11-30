# 日志与可观测性

新代码按以下约定记录决策和系统边界，既有代码在相关变更时逐步对齐。

## 1. 日志契约

需要用同一请求或工作流的日志回答发生了什么、在哪里、结果与原因。HTTP 头和指标端点见 [HTTP 契约](http-constitution.md)。

## 2. 格式与字段

### 2.1 输出

- 服务及常驻 worker 默认把结构化 JSON 写到 stdout；本地开发可用可解析的键值文本。用 `LOG_FORMAT=json|text` 选择。特定环境可按模块配置输出目的地。
- CLI 默认以 text 写 stderr，stdout 留给报告、路径或管道数据。

### 2.2 字段

| 字段 | 约束 |
|---|---|
| `timestamp`、`level`、`message` | 必填。UTC ISO 8601，精确到毫秒；级别见 §3。消息用稳定的小写 `domain: event`（如 `payment: authorized`），变量单列字段。 |
| `module`、`component` | 必填。`module` 保留真实模块或仓库名及连字符；`component` 用小写下划线，如 `api_client`。 |
| `operation` | 建议填写，用小写下划线命名动作，如 `authorize_payment`。 |
| `traceId` | 请求及工作流必填，由上下文自动附加；客户端离线日志最迟在上传前补齐。 |
| `userId`、`entityId` | 按需使用不敏感 ID（也可按领域用 `orderId`）。禁止邮箱、手机号、可用于登录的会话凭据。 |
| `outcome`、`errorCode` | 分支用 `success`、`failure`、`skipped`；错误带[业务或系统码](error-codes.md)。 |
| `elapsedMs`、`done`、`total` | 操作、外呼或批次完成时记耗时（毫秒），长任务记进度。 |

字段名统一 camelCase。示例：

```json
{"timestamp":"2026-06-06T08:30:00.123Z","level":"info","message":"payment: authorized","module":"order-service","component":"payment_service","operation":"authorize_payment","traceId":"7f3e2a1b-9c8d-4e5f-a6b7-c8d9e0f1a2b3","elapsedMs":98,"outcome":"success"}
```

## 3. 级别

| 级别 | 判据 |
|---|---|
| error | 系统失败向上传播、需要干预，例如未处理异常。每条失败路径只记录一次 error。 |
| warn | 已吸收的基础设施失败、重试、补偿、乐观锁冲突、限流或预期业务拒绝。记录原因与后续动作。 |
| info | 状态转移、第三方网络调用、改变返回语义的分支或汇总结果。 |
| debug | 未改变结果的内部路径、缓存命中、计算中间值、逐行处理。高频事件聚合或降至 debug。 |

生产默认 `info`，在启动时从 `LOG_LEVEL` 读取。排查时改配置并重启，结束后恢复；不在代码写死 debug 或增加运行时动态切换。

## 4. 记录位置

### 4.1 请求、探针与任务边界

- 共享中间件记录所有入站请求的开始与完成，包括认证拒绝和异常。入口以 info 记录方法、路径或操作、关键 ID、已脱敏的路径与查询参数、限长 JSON `requestBody`。令牌认证只记录适用头是否存在（如 `authorizationPresent`、`internalTokenPresent`，缺失也记 false），不据此推断认证结果。
- 出口以 info 记录方法、路径、`statusCode`、`outcome` 和 `elapsedMs`；成功与失败响应的 `responseBody` 和业务结果仅在 debug 记录。所有记录复用上下文的 `traceId`。
- **探针例外**：`/health`、`/health/*` 和配置的 liveness/readiness 在所有级别抑制例行出入站、载荷及依赖成功日志。仅对非 2xx、超时或异常记 error，附关联 ID、探针名或路径、可用的状态、耗时和脱敏诊断。可用性由指标（如 `http_requests_total`）记录。
- 定时任务与后台作业在开始、结束记 info，含名称、批大小、完成耗时与结果。消息接收和 ack/nack 记 info，含 topic/队列、消息 ID、结果。

### 4.2 业务与数据访问

- 状态变化记 info，含实体 ID、原状态 `from`、新状态 `to` 和原因。影响结果的分支有单条记录或汇总；幂等跳过记 info、键标识与 `outcome=skipped`，补偿或回滚原因记 warn。
- 自有数据库、缓存、队列的日常查询与事务提交/回滚记 debug，含操作、实体标识或事务范围；不得记录带值原始 SQL。已吸收的存储失败或冲突记 warn，记录操作、原因与降级路径。
- 预期 4xx 默认记 warn，含错误码、安全消息与上下文 ID；Go 已定义的哨兵按自身 LogLevel 记录；非预期 5xx 记 error，服务端可附已脱敏堆栈。

### 4.3 外部调用

每次第三方尝试在调用前记 info，含目标服务、HTTP 方法、主机/路径、操作、超时、脱敏参数与限长 JSON 请求体。完成时记录目标、操作、耗时、结果和实际收到的 HTTP `statusCode`；超时或传输失败记录错误类别。成功用 info，失败按 §3 用 warn/error；重试附尝试次数。响应载荷与解析结果只在 debug 记录，关联与探针规则同上。

## 5. 关联 ID

- 边界接收并回传有效的 `X-Request-Id` UUID，缺失或无效时生成。所有下游 HTTP 调用转发同一头，客户端从响应头取值用于同一操作。业务日志从 `ctx`、AsyncLocalStorage、MDC 等上下文自动取 `traceId`。无请求上下文的启动、退出和独立 CLI 见 §7。
- 消息封套顶层携带 `traceId`，与 `eventType`、`timestamp`、`data` 并列。发布方沿用请求 ID，无请求的任务生成 ID；消费者及所有扇出、后续 HTTP/消息继续传播。收到了缺少 ID 的消息时生成一个并记 warn。

## 6. 脱敏与载荷

| 数据 | info / warn / error | debug |
|---|---|---|
| 密码、密钥、token、会话凭据、认证头、完整卡号或证件号 | 所有级别禁止。健康或金融数据仅保留不透明 ID。 | 同左 |
| 精确位置等准标识符 | 省略或降低精度，例如位置取约 1 km。 | 在允许的排查窗口可记录原始准标识符，仍须排除任何级别都禁止的内容。 |
| 客户端 IP、用户自由文本 | 省略。 | 排查时可记录，敏感内容仍禁止。 |
| 堆栈 | 仅服务端。 | 仅服务端。 |

- URL 可能带密钥。只记经脱敏的 host 和 path；查询参数单独按允许列表转为结构化字段。路径参数、请求体、响应体均在序列化前按级别脱敏。
- 每份 JSON body 默认最多 **8 KiB 序列化 UTF-8**，项目可显式覆盖。过大时输出有界预览、`bodyTruncated: true`，已知原始大小则附 `bodyBytes`；整条日志保持合法 JSON。文件、multipart、二进制和流只记类型与已知大小。
- 先判断级别再采集，限制读取、缓冲和序列化。保留原请求/响应流；采集失败不得影响请求。不得直接输出原始头或未筛选对象。

## 7. CLI 与批处理

复用服务 logger，直接从 `LOG_LEVEL`、`LOG_FORMAT` 初始化，不因无关的数据库等配置缺失阻止子命令。独立命令通常没有 `traceId`；服务内后台任务按 §5 生成。沿用字段命名与脱敏规则。

- 开始以 info 记 `cmd` 和关键参数；完成记 `total`、`done`、`failed`、`elapsedMs`。下载、第三方请求、embedding 批次等跨网操作逐项记 info 和进度；本地解析、入库逐项记 debug，末尾一次汇总。
- 单项失败后继续时记 warn，含 item、进度，按需加 `batch`、`file`。中止时保留可定位的条目、批次和进度，将错误交入口写 stderr 一次。

## 8. 客户端

离线日志本地缓冲，在同步时关联 ID。界面展示安全消息，技术诊断放服务端；UI 热路径用异步或批量日志。崩溃报告包含关联 ID、应用版本和最近 N 条相关日志。SDK 与 sink 配置维护在模块的 `docs/specs/`；Go 请求日志中间件位于 `internal/middleware/logger.go`，见 [Go 项目结构](golang/go-project.md)。

## 9. 指标与分布式追踪

HTTP 服务记录 QPS、延迟与错误率，`/metrics` 的监听方式见 [HTTP 契约](http-constitution.md)。使用 OpenTelemetry 等时同时传播 `traceparent` 与请求 UUID。沿用 SDK 的 trace/span ID，把请求 UUID 作为 span 属性关联日志：上游 trace 可已存在，W3C trace-id 要求 32 位小写十六进制。[W3C Trace Context](https://www.w3.org/TR/trace-context/)
