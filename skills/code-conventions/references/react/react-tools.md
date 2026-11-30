# React 工具链

包管理、TSConfig、基础 lint 与格式化沿用 [TS/JS 工具链](../typescript/ts-tools.md)。

- **构建**。本规范的新全栈应用默认 Next.js App Router；React Router 的框架模式也是现行选择，已有 Remix 应用按其版本维护。新 SPA 和独立组件库默认使用 Vite；项目已选框架时沿用其构建工具。依据应用路由、取数及渲染需求选型。[React 应用选型](https://react.dev/learn/creating-a-react-app)
- **JSX 与热更新**。React 19 要求现代 JSX transform，无需专为 JSX 导入 React。使用 Fast Refresh 的模块保持组件纯净，将非组件导出拆出可能影响状态保留的热更新边界。
- **Lint**。在项目的 flat config 中启用 `eslint-plugin-react-hooks` 的兼容 recommended preset，检查 `rules-of-hooks` 与 `exhaustive-deps`；使用 Fast Refresh 时选适配框架的 `eslint-plugin-react-refresh` 配置，启用 `react-refresh/only-export-components`，按框架允许其约定导出。
- **组件测试**。React Testing Library 配项目的 Vitest（Vite 常用）或 Jest（既有 Next/CRA 常用），DOM 单测使用 jsdom。Vitest 可在 `test` 中设 `environment: 'jsdom'` 和 `setupFiles: ['./src/test-setup.ts']`；在 setup 中引入 `@testing-library/jest-dom/vitest`。Jest 默认全局 expect 则在 `setupFilesAfterEnv` 引入 `@testing-library/jest-dom`。网络拦截与断言见[组件测试](react-testing.md)。
