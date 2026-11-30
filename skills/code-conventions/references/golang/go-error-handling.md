# Go 业务错误与 HTTP 响应

本规范约定业务错误携带 HTTP 状态、业务码和公共消息，由 `internal/response` 的 `response.Error(c, err)` 统一写出。handler、service、repository 是业务包内的职责。[包边界](go-project.md) · [错误码](../error-codes.md)

## 契约与哨兵

`internal/apperror` 定义 HTTP 层所需接口：

```go
type HTTPError interface {
	error
	HTTPStatus() int
	BusinessCode() int
	UserMessage() string
	Details() string
	LogLevel() slog.Level
	StackFrames() []StackFrame
}
```

- 统一载体 `AppError` 保存 Status、Code、Msg、Detail、Cause、Stack、Level。每个业务码在该包只声明一个导出的 `*AppError` 哨兵；共享实例只读，无 Cause、Stack。service、handler 不重复声明业务哨兵。
- `Wrap(cause)` 复制值，附 cause 并采集调用点的结构化栈（实现可置于 `stack.go` 的 `captureStack()`）。`WithMsg(msg)` 返回替换公共消息的副本；`WithDetail(detail)` 返回追加内部详情的副本。调用不得修改共享哨兵或其共享底层数据。
- `Is(target)` 仅对同类业务错误按业务码比较；`Unwrap() error` 返回 Cause，使 `errors.Is` / `errors.As` 可穿过包装链。业务方法签名返回 `error`。
- 新增错误时按注册表确定业务码、HTTP 状态和公共消息。下表为本约定的预置项，4xx 可按哨兵配置用 Info 或 Warn，5xx 用 Error。

| 哨兵 | HTTP / 业务码 | 默认公共消息 | slog 级别 |
|---|---|---|---|
| `ErrValidation` | 400 / 1001 | parameter error | Info |
| `ErrUnauthorized` | 401 / 2001 | not authenticated | Warn |
| `ErrOTPCode` | 401 / 2002 | invalid or expired code | Warn |
| `ErrForbidden` | 403 / 3001 | forbidden | Warn |
| `ErrNotFound` | 404 / 4001 | resource not found | Warn |
| `ErrUniqueConflict` | 409 / 4093 | unique constraint conflict | Warn |
| `ErrInternal` | 500 / 5001 | system error | Error |

## 从存储到响应

| 位置 | 遇到错误时 |
|---|---|
| repository | 已知情形映射为哨兵，如 `errors.Is(err, pgx.ErrNoRows)` → `ErrNotFound`。未知数据库错误交 service 包装。成功时把 sqlc 行映射为模块业务类型。 |
| service | 已分类的预期错误保留业务语义；无效 OTP、未找到、限流等直接返回哨兵，需定制公共文案用 `WithMsg`。未分类基础设施错误在首次识别处 `ErrInternal.Wrap(err)` 或包装为合适的依赖错误。不要把已识别的 404 无条件包装成 500。 |
| handler | 解析参数、调用用例；失败时 `response.Error(c, err)` 后立即返回。绑定 helper 已写出错误时仅返回。参数解析失败用 `ErrValidation` 或其安全公共消息副本。取消逐 handler 的 `mapXxxErr` 和三参响应形式。 |
| middleware | 认证失败、限流等用对应哨兵；Redis 等系统错误包装 cause。Recovery 在恢复点采集异常栈。失败后终止处理，避免后续 handler 再次写响应。 |

## 单一出口与日志

- `response.Error` 接受 `error`，用 `var e apperror.HTTPError; errors.As(err, &e)` 提取语义。非 HTTPError 兜底用 `ErrInternal.Wrap(err)`，此时栈只定位兜底处。
- HTTP 状态由 `HTTPStatus()` 提供，信封仅使用 `BusinessCode()`、`UserMessage()` 和契约允许的公开字段校验明细。Gin 用 `AbortWithStatusJSON`。开发者 `Details()`、Cause、StackFrames 不进入响应。
- 预期的认证、校验、404 和 429 免采栈；DB、第三方故障（如 502）、不变量失败及 panic 采集。用 `runtime.Callers` 和 `runtime.CallersFrames` 生成 `StackFrame{File, Line, Function}`，JSON 键为 `file`、`line`、`function`。仅保留项目代码帧，排除 runtime 和模块缓存。避免在日志调用处以 `debug.Stack()` 代替源头栈。
- 由响应出口按 `LogLevel()` 带 context 记录一次。字段包括 errorCode、经脱敏的 error / detail、数组 stackTrace；原始错误可能含凭据，需先处理。启动、后台任务等无响应路径在分类处包装后交 `logger.ErrorCtx(ctx, ...)` 等记录。[日志](../observability.md) · [安全](../security.md)

## 验证与迁移

- 服务测试断言 `errors.Is(err, apperror.ErrOTPCode)` 并用 `errors.As` 取 HTTPError 核对状态；handler 测试用 httptest 确认 HTTP 401、成功解码且业务码 2002。覆盖包装后仍能匹配哨兵、对外无内部细节。
- 先完善共享错误类型、构造/包装方法和 `stack.go`，保留既有 `pkg/apperror` 等公开契约；再改统一响应出口，迁移各层返回值、middleware 和测试。移除旧映射与重复哨兵前，按需用临时别名兼容 `errors.Is` 调用者（如旧 `ErrDuplicateSMSTemplate = apperror.ErrUniqueConflict`）。调用方迁完后清理，避免为别名新建全局 repository 包。
