---
name: agents-scaffold
disable-model-invocation: true
description: 使用零依赖 Node 脚本在目标目录初始化单仓库项目，生成所选技术栈的脚手架和治理文档，预览文件冲突并按授权备份或覆盖。
allowed-tools: Bash, Read, AskUserQuestion
---

# Agents Scaffold

在目标目录原地初始化一个独立仓库。仅在用户明确调用本 skill 时执行；工具权限以宿主为准。

初始化只需选择技术栈。用户同时明确要求接入某个部署方案时，先生成基础骨架，再按服务的实际构建方式增量接入。已有项目直接维护相应服务的文件。部署规范可参考 `code-conventions` skill。

## 输入与预览

1. 确定 `--template`（后端 `server`、Web 应用 `web`、移动或桌面客户端 `client`）和 `--dir`（默认当前目录）。`--name` 默认取目录名；须为 2–50 个字符，以小写字母开头，由小写字母、数字和分隔用的连字符组成。用户已给出项目定位时，可用 `--description` 将这句单行说明写入新 README；未知就省略，不猜测，也不必为此暂停。
2. 查看目标目录，区分只有 `.git`、README 等起始文件的仓库与已有代码、构建配置的项目。脚本生成**整套**模板；已有项目只按用户明确的补入范围处理。若仅需个别文件，不在目标内运行整套脚本：可先在空的临时目录用同一项目名和 `--no-git` 渲染，再只引入获准的文件，核对它们的文档链接。已有实现且范围不清时，先确认；整套已获授权则不重复询问。
3. 运行 `--dry-run` 核对目标、模板和将新增、保留、备份或覆盖的路径。**零同名冲突不等于整套变更已获授权。** 已有 `README.md` 和 `.gitignore` 原样保留。列出其余冲突路径，按用户授权备份、覆盖或取消。`--on-conflict` 对本次运行的所有冲突统一生效，默认备份为 `*.bak`，重名时追加序号。只有全部冲突路径都获准覆盖时，才在预览和执行时都加 `--on-conflict overwrite`。各路径授权不同时，在空临时目录渲染，再按各自授权引入文件。

## 执行

以下示例从本 skill 目录运行。从其它位置调用时使用脚本的实际路径，`--dir` 相对命令执行目录解析。正式执行沿用预览参数，只移除 `--dry-run`。

```bash
node "scripts/scaffold.mjs" --template server --dir "./my service" --name my-service --description '汇总每月账单' --dry-run
node "scripts/scaffold.mjs" --template server --dir "./my service" --name my-service --description '汇总每月账单'
```

脚本复用目标目录已有的 `.git` 和分支。新建仓库时初始化空的 `main` 分支，首次提交留给用户。需要跳过 Git 初始化时，两条命令都加 `--no-git`。

## 产物与验收

- `README.md` 面向项目使用者；`AGENTS.md` 维护项目约定，`CLAUDE.md` 指向它。术语、进度、详细开发流程分别见 `CONTEXT.md`、`ROADMAP.md`、`WORKFLOW.md`。契约与项目私有约定放在 `docs/`，功能规格与计划分别放在 `docs/specs/`、`docs/plans/`；有内容时再建目录。
- 对照预览检查实际落盘文件和新文档的相对链接；渲染标记不应残留，有意保留的配置示例不是错误。新仓库用 `git check-ignore` 核实私有配置被忽略、无密钥示例可跟踪。若 `.gitignore` 被保留，按它的真实规则说明缺口，不擅改已有例外；`--no-git` 且无仓库时不声称做过 Git 验证。
- 区分“脚手架生成并核对”和“应用已启动、测试通过或已部署”。只报告实际执行的检查和范围，不把占位命令或模板测试当作应用验证，也不为验收执行部署。
- 转述 `created:`、`kept:` 及全部 `backed up:` 路径。若中途失败，转述 stderr 的备份和 `partial:` 清单。新建目标时清单只记根目录，已有目标时清单不含直接覆盖的文件。若使用了覆盖策略，即使没有 `partial:`，也要对照预览核实受影响路径，并标明无法确认的覆盖。清理前核对具体路径和授权，保留备份、已有的 `.git` 和用户文件。
