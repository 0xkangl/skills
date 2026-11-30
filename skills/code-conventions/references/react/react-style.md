# React 组件与 Hook

TS/JS 基础约定见[编码风格](../typescript/ts-style.md)，组合与分层见[设计模式](../patterns.md)。

## 组件与 JSX

- TS 项目用 `.tsx` 写 JSX、`.ts` 写纯逻辑、类型和 Hook，组件测试用 `*.test.tsx` 镜像源码；JS 项目沿用其 JSX 配置。组件符号与文件同名用 `PascalCase`，自定义 Hook 用 `useCamelCase`。处理器用 `handleSubmit`，对应 prop 用 `onSubmit`；布尔 prop 用 `isLoading`、`hasError`、`canSubmit`。
- 新组件写成函数，在参数处解构 props。封闭形状用 `type Props`，需声明合并或公共扩展点时用 `interface`；组件直接声明参数，让 JSX 推断返回类型，省去 `React.FC`。实质修改旧 class 组件时，在能保持生命周期行为的前提下迁移；自行实现 Error Boundary 仍可用 class。
- 空元素自闭合，不需包装元素时用 fragment。布尔条件用 `&&`（计数先转布尔以免渲染 0），二选一用三元，守卫用早返回；多行计算放在 JSX 外。
- 用 `children` 插槽、render prop 或组件类型 prop 组合，不继承组件来特化行为。Tabs、Accordion 等成组控件可用 compound component + Context；弹层、tooltip、toast 用 `createPortal` 跨越容器裁剪或层叠限制。

## Hook、状态与性能

- 在函数组件或自定义 Hook 顶层、条件返回之前调用 Hook，依赖数组列全读取的响应式值。React 19 的 `use(resource)` 可在渲染时按条件或循环调用，仍限组件或 Hook 内，不能包在 `try/catch` 中。只有复用有意义的逻辑才抽 Hook。[use](https://react.dev/reference/react/use)
- 单组件状态用 `useState`；少数组件共享时提升至最近公共祖先并传 props；theme、auth、locale 等跨分支低频值用 Context。Context 值变化会刷新订阅者，高频共享或跨路由保留的状态选 Zustand、Jotai、Redux Toolkit 等适合项目的 store。
- 能从 props 或 state 推出就直接在渲染时计算。列表 key 在兄弟间唯一且跨渲染稳定，可增删、重排的列表用数据 ID。用 profile 确认热点后再采用 `memo`、`useMemo`、`useCallback`。

## 数据、边界与表单

- 服务端数据交给框架加载机制、异步 Server Component 或 TanStack Query / SWR，避免复制到客户端 store。必须在 Effect 取数时处理卸载、过期响应及错误，按需要补缓存和重试。
- 按用户可独立等待的区域放 `Suspense`，为同一数据流程选择能展示错误、支持恢复的上级 Error Boundary；可复用路由已有的错误边界。
- Next.js App Router 的页面和布局默认是 Server Component。需要 state、effect、ref、事件或浏览器 API 的部分，在进入客户端模块树的入口、import 前写 `'use client'`；其导入的模块继承该边界。[Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- 有明确提交步骤的表单优先非受控输入，提交时读取 `FormData`，支持时使用 form action。值驱动其他 UI、实时校验或格式化时用受控输入。多步、动态字段、跨字段校验等复杂场景可采用 React Hook Form / TanStack Form。
