# Go HTTP 输入校验

Go HTTP 服务使用 `github.com/go-playground/validator/v10`。请求 DTO 归业务包 HTTP 适配器，校验失败经[统一错误出口](go-error-handling.md)写 HTTP 400 / 业务码 1001。[HTTP 契约](../http-constitution.md) · [错误码](../error-codes.md)

## 按框架选择入口

| 框架 | 绑定、校验及响应 |
|---|---|
| chi | handler 解码 JSON；失败返回 `ErrValidation.WithMsg("invalid request body")`。解码成功调用共享的 `internal/validator.ValidateStruct(v any) *AppError`，有错则写响应并返回。用 `validate:"required,email"` 等 tag。 |
| Gin | 在共享 `internal/httpx.BindJSON(c, &req) bool` 内调用 `c.ShouldBindJSON(req)`。DTO 用 `binding:"required,email"`；Gin 在绑定时已校验。helper 失败时以 Debug 记录脱敏后的路径与校验诊断，向客户端返回通用 `ErrValidation`，返回 false。handler 直接返回，避免重复解析、校验或写响应。 |

chi 的 `ValidateStruct` 延迟初始化并复用并发安全的 validator 实例，用 `validator.New(validator.WithRequiredStructEnabled())`；使用前注册 JSON 字段名映射以及项目自定义规则。把 `validator.ValidationErrors` 转为统一业务错误，其他调用错误按内部故障处理。Gin 默认配置识别 `binding` 标签；通用客户端消息无需提取字段名，若另行显示字段名需显式配置映射。

## 字段与格式

| tag | 语义 |
|---|---|
| `required` | 必填，按类型判空；标量的 0、false 等零值也会失败。允许显式零值时用可表达是否缺失的类型。 |
| `email`、`url`、`uuid` | 校验格式。有效 URL 仍需独立检查可访问目标。[安全](go-security.md) |
| `min=N`、`max=N`、`len=N` | 最小、最大或精确限制。按类型分别表示字符串长度、数值或集合元素数。 |
| `oneof=ios android web` | 枚举值限制。 |
| `omitempty` | 字段判空时跳过后续规则；可选字段放首位，不与 required 叠加。 |

规则以逗号组合，如 `validate:"required,min=1,max=100"`。普通字段用 tag，避免逐字段手工重复检查。BIGSERIAL / BIGINT 主键用 `strconv.ParseInt(value, 10, 64)`，并校验业务范围；UUID 校验用于契约定义的 UUID 字段（如外部标识）。

## 字段消息与特殊输入

- chi 按契约在 `message` 中给出可公开的字段消息，多条用 `; ` 连接；字段名用 JSON camelCase，禁止暴露 Go 内部名或原始 validator 错误。字符串可用 `{field} is required`、`must be at least/at most {param} characters`；数值与集合须换用对应语义和单位。email / URL 用 `must be a valid email/URL`，其他规则可用 `{field} {tag} validation failed`。Gin 对外仅返回通用文案。
- PATCH 三态（省略=不改、null=清空、给值=更新）用 `OptionalString` 等类型保留存在性，解析后校验内部值；不要直接为该类型套普通字段规则。其他带 tag 的字段仍走框架校验。
- 路径参数在 handler 解析和校验。查询参数从 `r.URL.Query()` 赋给 query DTO 后校验；业务区分缺省与空值时检查键是否存在。请求头（如 `X-Client-Platform`）由适用路由的中间件校验。
