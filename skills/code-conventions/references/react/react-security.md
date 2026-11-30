# React 安全

按[TS/JS 安全](../typescript/ts-security.md)与[通用安全](../security.md)处理边界，在组件、构建及 Server Functions 额外检查以下事项。

- **HTML**。普通内容用 JSX 文本渲染。逐处审查 `dangerouslySetInnerHTML` 的输入，在创建要传入的 HTML 时用 DOMPurify 等维护中的净化器按允许列表处理，净化后不再拼接。React 19.3 支持 Trusted Types；站点强制该策略时，传入由可信净化策略生成的 `TrustedHTML`。[React 19.3](https://react.dev/blog/2026/09/09/react-19-3)
- **URL**。不可信的 `href` / `src` 先用 URL 解析器处理，按用途允许协议及目标。外链一般允许 HTTPS/HTTP，邮件链接单独允许 `mailto:`；拒绝未授权的 `javascript:`、`data:`。仅接受站内链接时，解析后比对 origin。即使 React 19 会阻止特定 JavaScript URL，应用仍须检查目标。外链新开页配 `rel="noopener noreferrer"`。
- **状态与会话**。先按 schema 提取允许字段，再写入 state；深合并及动态属性写入遵循原型污染防护。会话凭据存 `HttpOnly`、`Secure` Cookie，禁存 `localStorage`。Cookie 鉴权的变更请求启用通用规范的 CSRF 防护，如同步器令牌；核验来源和设置适当的 `SameSite` 提供附加保护。
- **服务端授权**。每个需要权限的 API / Server Action 在服务端认证，对目标记录逐次授权；客户端路由或 JSX 可见性只管理 UI。把 action 参数视为外部输入，用 schema 校验后再写入，解析 `FormData` 时区分缺失、空值和有效值；敏感操作限流。[Server Functions](https://react.dev/reference/rsc/use-server)
- **公开产物**。Next.js 的 `NEXT_PUBLIC_*`、Vite 的 `VITE_*`、已有 CRA 的 `REACT_APP_*` 仅放公开值；改 env 时检查客户端实际可见的内容。生产 source map 仅私下传至错误追踪系统，剥离公开副本。
- **CSP 与依赖**。服务端配置 CSP，避免在 `script-src` 允许 `unsafe-inline` / `unsafe-eval`；SSR 需内联脚本时可用每次响应独立的 nonce。引入 UI 或富文本库时检查审计结果（如 `npm audit`）及其处理不可信 HTML 的方式。
