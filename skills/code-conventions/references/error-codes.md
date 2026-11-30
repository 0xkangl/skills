# API 错误码

有 JSON 内容的成功响应使用 `{"code":0,"message":"ok","data":{}}`；错误响应提供业务 `code`、可对外显示的 `message` 和可选 `details`。HTTP 状态另行设置。

| 业务码段 | 类别 | HTTP 状态 |
|---|---|---|
| 1000–1999 | 参数 | 400 |
| 2000–2999 | 认证 | 401、403、409、429 |
| 3000–3999 | 权限 | 403 |
| 4000–4999 | 业务 | 400、403、404、409 |
| 5000 起 | 系统 | 500 |

| 业务码 | HTTP | 消息 | 触发条件 |
|---|---|---|---|
| 1001 | 400 | Parameter error | body、查询参数或路径参数校验失败；`details` 在契约支持时提供可定位且可公开的字段错误；既有端点保留字段消息策略 |
| 2001 | 401 | Not authenticated | 受保护路由缺少或收到无效认证头（项目示例） |
| 3001 | 403 | Forbidden | 角色无权执行该资源操作（项目示例） |
| 4000 | 400 | Business error | 一般业务约束冲突；按场景提供安全消息 |
| 4001 | 404 | Resource not found | 请求的资源不存在 |
| 4093 | 409 | Unique constraint conflict | 请求违反唯一约束 |
| 4090 | 409 | Idempotency key conflict — request in progress | 同一幂等键正在处理或已用于不同请求体 |
| 4091 | 400 | Invalid idempotency key format | `Idempotency-Key` 不是有效 UUID |
| 5001 | 500 | System error | 非预期错误；诊断详情仅供服务端排查 |

幂等重试、分页及无响应体的状态见 [HTTP 契约](http-constitution.md)。
