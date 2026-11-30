# React 组件与 Hook 测试

同一仓库沿用一种组件测试运行器。[TS/JS 测试](../typescript/ts-testing.md)涵盖运行器、网络拦截与 E2E。

## 测用户能观察的行为

- React Testing Library (RTL) 渲染真实组件。按角色与名称 `getByRole(role, { name })`、表单 label、可见文本查找；图片可用 alt，其次 title，缺少合适语义时才用 test ID。避免 `container.querySelector` 绕开可访问性，也不检查内部 state、子组件 props、Hook 调用或渲染次数。
- 单元素即时查询用 `getBy*`，断言缺失用 `queryBy*`（无匹配返回 null），等待元素出现用 `await findBy*`；多匹配时三者均报错。其他异步断言用 `await waitFor(() => expect(...))`，不写定时休眠。
- 每测调用一次 `userEvent.setup()`，等待 `user.type`、`user.click` 等交互。仅在需直接驱动底层事件时使用 `fireEvent`。直接测试 Hook 的公共 API 用 `renderHook`；手动触发更新时用 `await act(async () => { ... })`。定位并修复 act 告警。
- 用 `test-utils.tsx` 的 `renderWithProviders` 复用主题、查询客户端等 provider，每次创建独立状态。不默认 mock React Hook 或其子组件。按 [MSW 生命周期](../typescript/ts-testing.md)模拟 API，请求失败等场景用 `server.use(...)` 临时覆盖。
- 用 axe（vitest-axe / jest-axe）检查适用的可访问性规则。组件外观用 Playwright / Cypress 截图比对；文本快照限于纯数据序列化。

## 默认覆盖目标

| 对象 | 验收 |
|---|---|
| 纯工具函数 / 自定义 Hook | 覆盖率分别 ≥ 90% / 85% |
| 展示型 / 容器组件 | ≥ 80% / 70%；前者验证用户行为，后者覆盖主流程与错误态 |
| 页面 | 每条路由至少冒烟一次，关键 E2E 独立运行 |
