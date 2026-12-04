# Changelog

## [2.3.0](https://github.com/0xkangl/SKILLS/compare/v2.2.0...v2.3.0) (2026-12-04)


### Features

* **agents-scaffold:** 仅生成 AGENTS.md 作为项目指令入口 ([976e09e](https://github.com/0xkangl/SKILLS/commit/976e09ef778d586afefb6b63c22fded048bcab83))
* **agents-scaffold:** 支持本地执行项目模板 ([5c0e580](https://github.com/0xkangl/SKILLS/commit/5c0e5808c34fb3a61a79b9b359d6fbda56fe8c5b))

## [2.2.0](https://github.com/0xkangl/SKILLS/compare/v2.1.1...v2.2.0) (2026-12-01)


### Features

* **agents-scaffold:** 将 Fly.io 和 Cloudflare 部署改为按需接入 ([0644e27](https://github.com/0xkangl/SKILLS/commit/0644e2707ff7e627e382e89264f2768deae49348))
* **agents-scaffold:** 生成项目 README，保留已有配置并拒绝未配置的检查 ([d577d64](https://github.com/0xkangl/SKILLS/commit/d577d648a08966f71f129e49e795ffcba2b8475d))


### Bug Fixes

* **agents-scaffold:** 明确局部生成、Git 初始化和待验收工作的处理规则 ([8877c66](https://github.com/0xkangl/SKILLS/commit/8877c66976fd9210ddb01f4d0ae5c4d1feca3c5f))
* **agents-scaffold:** 明确覆盖授权和失败恢复范围，纠正模板检查说明 ([a41007d](https://github.com/0xkangl/SKILLS/commit/a41007d628c17cb3fc31de63ad22eec3897dfc6d))

## [2.1.1](https://github.com/0xkangl/SKILLS/compare/v2.1.0...v2.1.1) (2026-11-30)


### Bug Fixes

* **codebase-audit:** 分开保存审计原件与复核结果以支持续跑 ([30e604c](https://github.com/0xkangl/SKILLS/commit/30e604c3ed2fcc4e9d90ed584a9733035dbc31fd))
* **diagnose-and-fix:** 明确只诊断的停止点和修复方案选择 ([8da4cd3](https://github.com/0xkangl/SKILLS/commit/8da4cd31a418e51f26a2c04b4ecc4f43cfdf65fc))
* **remediate-apply:** 保护并发状态回写并恢复中断提交 ([2e78fbd](https://github.com/0xkangl/SKILLS/commit/2e78fbda3d8dab48948e94a68131d2b0409c7e87))
* **remediate-suggest:** 防止误用分析产物和覆盖同名文件 ([b82230e](https://github.com/0xkangl/SKILLS/commit/b82230edfca7d4cdcd4f7e450c9ae8756cab4a6e))

## [2.1.0](https://github.com/0xkangl/skills/compare/v2.0.0...v2.1.0) (2026-11-30)


### Features

* **code-conventions:** 添加 C# 与 .NET 开发规范 ([f69740b](https://github.com/0xkangl/skills/commit/f69740b9b4dbe02fa3cefd4298d0cb1e49a6bde7))

## [2.0.0](https://github.com/0xkangl/skills/compare/v1.5.0...v2.0.0) (2026-11-27)


### ⚠ BREAKING CHANGES

* **diagnose-and-fix-batch:** remove the batch repair skill
* **engineering-guidelines:** The plugin no longer bundles engineering-guidelines. Install the global guidelines from https://github.com/0xkangl/agents.
* **agents-scaffold:** Invoke scaffold.mjs directly with --template. The workspace, module, and single subcommands have been removed.

### Bug Fixes

* **agents-scaffold:** create documentation directories only on demand ([7b531e3](https://github.com/0xkangl/skills/commit/7b531e3332d34382f3e385c412506d575b63d8c3))


### Code Refactoring

* **agents-scaffold:** support only single-repository scaffolding ([8ee937d](https://github.com/0xkangl/skills/commit/8ee937db26e1de4daf994ca3967898f2e90dd089))
* **diagnose-and-fix-batch:** remove the batch repair skill ([2a9f0b5](https://github.com/0xkangl/skills/commit/2a9f0b5a64dcbf4f3f4ef5e8130389c68eb1a826))
* **engineering-guidelines:** remove the migrated skill ([55202ca](https://github.com/0xkangl/skills/commit/55202ca3512d1a6d913589641a2bd0c4ba7cc7e7))

## [1.5.0](https://github.com/0xkangl/skills/compare/v1.4.1...v1.5.0) (2026-11-18)


### Features

* **engineering-guidelines:** require test-first independent test ownership ([a03a3bf](https://github.com/0xkangl/skills/commit/a03a3bfa43a5194bbb9dd9c1795b5aba23a9c396))

## [1.4.1](https://github.com/0xkangl/skills/compare/v1.4.0...v1.4.1) (2026-11-17)


### Bug Fixes

* **engineering-guidelines:** clarify worktree defaults and exceptions ([c919730](https://github.com/0xkangl/skills/commit/c9197308b881c90deb7fea3a53745736c724daab))
* **engineering-guidelines:** define post-merge cleanup defaults ([8ec1929](https://github.com/0xkangl/skills/commit/8ec19295a0b222225d437a34f3d308fc2451f946))
* **engineering-guidelines:** report execution context at task boundaries ([e5dcf5c](https://github.com/0xkangl/skills/commit/e5dcf5cff13ff50f0f1b8f53a15fccb18e68e2fc))

## [1.4.0](https://github.com/0xkangl/skills/compare/v1.3.0...v1.4.0) (2026-11-17)


### Features

* **docs-maintain:** 新增基于代码证据的文档维护 skill ([bccd829](https://github.com/0xkangl/skills/commit/bccd8290caf2be48ba629097d3ce17a56142be92))
* **engineering-guidelines:** add first-principles design constraints ([2fa4d86](https://github.com/0xkangl/skills/commit/2fa4d86ff5d7f22aaeeae6f744c8bd5bdbd9bb3f))
* **engineering-guidelines:** prefer worktrees and task delegation ([148afde](https://github.com/0xkangl/skills/commit/148afde96922273a48a4157b9f50b18ceb0c2241))
* **remediate-suggest:** 修复方案先评估删除与简化 ([951de64](https://github.com/0xkangl/skills/commit/951de6474239e84c8e272a8cf6f8c20a61019888))
* **remediate-suggest:** 要求多方案说明具体推荐理由 ([f9bb7a3](https://github.com/0xkangl/skills/commit/f9bb7a35bd608e1851b96209bd55645eea18cf1b))
* **remediation:** 支持审查补充要求并纳入修复验收 ([57003d6](https://github.com/0xkangl/skills/commit/57003d6c6f142066e80d0ed2ef8efa383d431392))
* **test-fix:** 增加修复提交与推送流程 ([8ad65aa](https://github.com/0xkangl/skills/commit/8ad65aad3d1d489d00082589180da6eea0b3e04a))
* **test-fix:** 添加手动测试运行与修复 skill ([8bc8675](https://github.com/0xkangl/skills/commit/8bc86752fa308bc0fdb214dc12bceb1b2dae852f))


### Bug Fixes

* **engineering-guidelines:** isolate worktree task branches ([2d351ad](https://github.com/0xkangl/skills/commit/2d351ad06002d06c42925a08707a88e6e6e69852))

## [1.3.0](https://github.com/0xkangl/skills/compare/v1.2.0...v1.3.0) (2026-11-11)


### Features

* **code-conventions:** 按业务模块组织 Go 服务代码 ([a625bee](https://github.com/0xkangl/skills/commit/a625beeb00397a47b6f15f57833c9a5e0ba85de2))
* **code-conventions:** 规范数据库分页、请求日志与缓存层级 ([63b1ddd](https://github.com/0xkangl/skills/commit/63b1ddd4a3cd51235c4bd6d3c5a018cd3ab1b5cf))


### Bug Fixes

* **code-conventions:** 对齐指令与示例并完善服务配置 ([de9367e](https://github.com/0xkangl/skills/commit/de9367e72b0cb08bc7597e95d828f2f7933164ce))
* **engineering-guidelines:** 对齐三方规范并恢复历史需求 ([6cd0487](https://github.com/0xkangl/skills/commit/6cd0487fe942e76de609c9ac5eb5fbdec7205afe))
* **skills:** 优化诊断修复编排与报告合并可靠性 ([dec6835](https://github.com/0xkangl/skills/commit/dec68358f2279d23bcd45ca0198115d8d019470a))

## [1.2.0](https://github.com/0xkangl/skills/compare/v1.1.0...v1.2.0) (2026-09-10)


### Features

* **agents-scaffold:** align generated agent workflows ([a73ce75](https://github.com/0xkangl/skills/commit/a73ce75fa4e52767e65349b2f795c09fa4fe9497))
* **agents-scaffold:** 模板主指令文档改为 AGENTS.md，CLAUDE.md 为一行指针 ([cb0f2b6](https://github.com/0xkangl/skills/commit/cb0f2b67ec87fb63b27feadcce629b2e246e5182))

## [1.1.0](https://github.com/0xkangl/skills/compare/v1.0.0...v1.1.0) (2026-09-10)


### Features

* **code-conventions:** 增加项目文档与仓库工作流规范及按需入口 ([1d07705](https://github.com/0xkangl/skills/commit/1d07705d567a4c576a8164722251a7d86dba8c4e))


### Bug Fixes

* **code-conventions:** 明确部署授权与失败恢复边界以避免无关阻塞 ([ff2da07](https://github.com/0xkangl/skills/commit/ff2da07f32e4eaab7f83a299c4644ac925cea509))
* **engineering-guidelines:** 校准执行边界与验证要求并补充中文对照 ([acbc0ba](https://github.com/0xkangl/skills/commit/acbc0bac9d94b28e28819130fcfbf80bfcd83f82))

## 1.0.0 (2026-08-21)

首个 plugin 化版本：新增 `.claude-plugin/` manifest 与自指 marketplace，支持在 Claude Code 里以 `/plugin` 两步装载全套 skills；后续版本由 release-please 依 Conventional Commits 自动生成。
