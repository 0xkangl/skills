# TypeScript / JavaScript 工具链

沿用项目已选工具。在 `package.json` 提供统一命令，CI 调用同一入口。

## 编译与解析

- 接入 TypeScript 的模块显式启用 `strict`，CI 执行 `tsc --noEmit`。另开 `noUncheckedIndexedAccess`、`noImplicitOverride`、`noFallthroughCasesInSwitch` 和 `verbatimModuleSyntax`；它们独立于 `strict`。仅在使用值时保留运行时 import，类型用 `import type`。
- 依据实际宿主配对 `module` 与 `moduleResolution`。打包器示例为 `ESNext` + `bundler`，现代 Node 双模块解析示例为 `NodeNext` + `NodeNext`。按部署环境选择 `target`（如 ES2022）及所需运行时 API；声明类型不会给宿主添加 API。
- 纯 JS 按需启用 `allowJs`、`checkJs` 并指定覆盖范围。未接入 TS 的项目沿用普通 JS ESLint 规则，省略 TSConfig、类型服务及 typecheck 步骤。

## Lint 与格式化

- Lint 用 ESLint flat config 或 Biome；格式化统一用 Prettier 或 Biome。采用 ESLint 时交由格式化器管理缩进等排版。
- TS 的 ESLint 配置使用 `typescript-eslint` 的 `recommendedTypeChecked`、`@typescript-eslint/no-explicit-any: error` 与 `no-console: warn`。ESM 配置文件用 `eslint.config.mjs`，或在 `"type": "module"` 包中用 `eslint.config.js`。支持 `eslint/config` 的 `defineConfig` 时优先使用它。
- typescript-eslint v8 的 `parserOptions.projectService: true` 按文件寻找最近的 TSConfig。将 `files` 限于需检查的 TS/TSX/MTS/CTS，设置 `tsconfigRootDir` 为配置目录，逐包确认源码与测试在 `include` / `files` 内且未被排除。忽略生成物，未纳入类型项目的 JS / 配置脚本单设非类型检查规则块。
- 不支持类型服务的旧版可用 `parserOptions.project` 指向覆盖目标文件的配置（如 `tsconfig.eslint.json`），同样设置根目录。两种方式只选其一。升级前核对 ESLint、typescript-eslint 和编译器的支持矩阵。TS 7.0 未提供旧 JS 编译器 API，依赖此 API 的插件须使用兼容版本或官方并行方案。[typed linting](https://typescript-eslint.io/getting-started/typed-linting/) · [TS 7.0 工具兼容说明](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)

## 依赖与命令

- 新项目优先 pnpm（共享存储、依赖隔离、workspace），已有 npm 项目沿用 npm。提交对应锁文件，monorepo 用 workspace，区分 `dependencies` / `devDependencies`，定期执行[依赖审计](ts-security.md)。
- 典型脚本为 `lint` → `eslint .`，`format` → `prettier --write .`，`typecheck` → `tsc --noEmit`，`test` → `vitest run --coverage`，`check` 依次执行适用的 typecheck、lint、test；采用 Biome/Jest 等工具时换成对应命令。
