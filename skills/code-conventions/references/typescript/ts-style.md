# TypeScript / JavaScript 编码风格

适用于 TS 和 JS。命名、组织与设计沿用[通用编码风格](../coding-style.md)及[设计模式](../patterns.md)。

## 类型与边界

- 给导出函数、共享工具和公共方法标注参数与返回类型。局部明显的类型交给推断，重复的对象形状抽成具名类型。React 组件的 JSX 返回类型按 [React 约定](../react/react-style.md)推断。
- 可扩展或需声明合并的对象契约用 `interface`，联合、交叉、元组、映射及工具类型用 `type`。封闭选项优先字面量联合，如 `'admin' | 'member'`；外部互操作要求运行时枚举时沿用相应表示。
- 外部输入和捕获的异常按 `unknown` 处理，使用 schema、类型守卫或 `instanceof Error` 收窄；应用代码避免 `any` 和未经验证的断言。类型由调用者输入决定时用泛型。
- 不改写入参。用 `Readonly<T>`、`readonly T[]` 或 `ReadonlyArray<T>` 表达只读契约，常量数据用 `as const`。spread 和 `Readonly` 都只处理一层，更新嵌套值时复制实际变更的路径。

## 运行时行为

- 异步流程优先 `async/await`。需要恢复或转换错误时才捕获；保留原错误，或在运行环境支持时用 `throw new Error(message, { cause: error })` 增加上下文。
- 新模块优先 ESM 与具名导出；保留框架要求的 default export 和已发布模块接口。优先 `const`，重新赋值用 `let`，禁用 `var`。用严格等号 `===` / `!==`，可空访问和默认值用 `?.` / `??`。
- 生产代码使用[结构化日志](../observability.md)，不保留调试用 `console.log`。

## JavaScript 文件（JSDoc / 纯运行时）

在 `.js` / `.jsx` 的公共边界写与运行时一致的 JSDoc（如 `@param`、`@returns`），已接入 TS 检查的 JS 文件必须由项目级 `checkJs` 或逐文件的 `// @ts-check` 覆盖；确认 CI 实际检查了目标文件。命名、不可变更新、错误处理及日志规则与 TS 共用。[工具配置](ts-tools.md)
