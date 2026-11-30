# TypeScript / JavaScript 测试

遵循[通用测试规范](../testing.md)。React DOM 的查询与交互见[组件测试](../react/react-testing.md)。

- **运行器与组织**。同一仓库统一单测运行器，新项目优先 Vitest，已有 Jest 项目沿用 Jest。使用二者相近的 `describe`、`it` / `test`、`expect` API，迁移时验证 mock、计时器及模块加载差异。测试就近命名为 `*.test.ts` 或放在镜像源码布局的 `__tests__/`，按准备、执行、断言组织，一测一行为，用例名描述期望。
- **替身与隔离**。优先真实对象或内存 fake，只在外部依赖边界用 `vi.fn()` / `vi.mock()` 或 Jest 对应 API。控制时钟（如 `vi.useFakeTimers()`）、随机源及外部状态，用后还原，避免跨测试共享可变状态和顺序依赖。
- **网络**。单测及组件测试需要模拟 HTTP 时用 MSW 在网络边界拦截，保留真实 fetch / 客户端逻辑。在 Node 中用 `setupServer`，MSW v2 用 `http`、`HttpResponse` 定义处理器。套件启动时 `server.listen({ onUnhandledRequest: 'error' })`，每测后 `resetHandlers()`，结束时 `close()`。测试目标为真实服务连通性时使用隔离的集成环境。
- **端到端与覆盖**。Playwright 验证跨页面等关键真实浏览器流程，在 CI 独立阶段运行。单测覆盖业务逻辑的分支和异常路径，默认覆盖率目标 ≥ 80%；Vitest 命令为 `vitest run --coverage`。
