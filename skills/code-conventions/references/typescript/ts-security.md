# TypeScript / JavaScript 安全

按模块边界应用[通用安全规范](../security.md)，React 与 Server Functions 另见[React 安全](../react/react-security.md)。

- **密钥**。服务端从受管配置或 Node 的 `process.env` 读取，启动时校验必需值，缺失立即失败。真实 `.env` 加入忽略规则。所有进入客户端 bundle 的值都可公开读取，`VITE_*` / `NEXT_PUBLIC_*` 仅放公开配置。[配置及双前缀约定](../configuration.md)
- **输入**。在网络、文件等信任边界用 Zod 或 Valibot 校验字段类型与业务范围，再从 schema 推断 TS 类型。校验失败应拒绝该输入；TS 类型断言无法执行运行时校验。
- **注入与出站请求**。SQL 用绑定参数或 ORM 的参数 API（Prisma / Drizzle）；写入 DOM 用文本节点或框架默认转义，直接插入 HTML 前按目标上下文净化。子进程使用独立参数数组及无 shell 的 API。代请求用户提供的 URL 时限制协议、目标主机和实际连接地址，重定向也须核验。外部 fetch 设置超时，区分网络失败与 HTTP 错误状态。
- **动态键**。写入或递归合并外部对象前按 schema 筛选允许字段，拒绝能改写原型的键路径（含 `__proto__`、`constructor.prototype`）。字典用 `Map` 或 `Object.create(null)`，需要深合并时采用经审查的实现。
- **依赖**。提交锁文件，采用 `pnpm audit` 或 `npm audit`，CI 阻断高危及以上漏洞。引入包前检查维护状况、体积与传递依赖。
- **Web**。HTTPS 站点配置适用的 CSP、`X-Content-Type-Options` 和 HSTS。会话 Cookie 设置 `HttpOnly`、`Secure` 与适合交互流程的 `SameSite`。
