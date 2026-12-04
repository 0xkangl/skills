# agents-scaffold

用零依赖 Node 脚本在目标目录原地初始化单仓库项目。选择后端服务（`server`）、Web 应用（`web`）、移动或桌面客户端（`client`），或本地命令行工具、脚本和批处理任务（`local`）。Agent 的调用、授权与验收流程见 [SKILL.md](SKILL.md)。

## 快速上手

```bash
cd skills/agents-scaffold
node "scripts/scaffold.mjs" --template server --dir "./my service" --name my-service --description '汇总每月账单' --dry-run
node "scripts/scaffold.mjs" --template server --dir "./my service" --name my-service --description '汇总每月账单'
```

例如，预览本地账单处理工具的骨架可运行 `node scripts/scaffold.mjs --template local --dir ./bill-tool --dry-run`。核对后移除 `--dry-run` 即可生成。生成后在 Makefile 的 `run` 目标中填入项目的实际处理命令，再用 `make run` 执行。

`--dir` 默认当前目录，`--name` 默认取目录名。可选的 `--description` 接受一行项目定位，只写入新 README。目标目录本身有 `.git` 时沿用其分支。否则脚本会在目标目录初始化 `main`，即使上级目录已是仓库。要沿用上级仓库，可加 `--no-git`。

**已有项目：** 脚本生成整套模板。先对照 `--dry-run` 的路径确认范围。已有 `README.md` 和 `.gitignore` 在两种冲突策略下都保留，不改名、不合并；私有环境文件的忽略规则如有缺口，需另行核对补入。其他冲突默认备份为 `*.bak`（重名时追加序号），`--on-conflict overwrite` 会覆盖本次运行中的全部冲突文件，只有全部获准覆盖时才在预览和正式命令上加此选项。

## 生成的文件

- `README.md` 为人提供项目定位（如已知）和现有文档入口；可运行的安装、使用说明在项目接通后再添加。
- `AGENTS.md` 汇集项目规则与技术栈说明。`CLAUDE.md` 指向它。`CONTEXT.md` 维护术语；`ROADMAP.md` 记录进度，不授予执行权限；`WORKFLOW.md` 说明何时更新规格、编写计划及选择 SDD/TDD。
- 各栈带有 Makefile。`make help` 列出目标。`make test`、`make check` 及适用的 `make release-check` 在所需检查尚未接入时会失败并指出缺项。后端和 Web 的部署平台可在初始化后选择，选定后再向目标服务添加配置、发布命令和部署说明。
- 新 `.gitignore` 排除 `.env`、环境专用配置、`.claude/settings.local.json`，允许跟踪无密钥的 `.env.example`、`.env.*.example` 和团队共用的 `.claude/settings.json`。

添加文档时再创建相应目录。契约与私有约定放在 `docs/`，功能规格放在 `docs/specs/`，实施计划放在 `docs/plans/`。

## 验证脚手架

在本 skill 目录运行：

```bash
node --test scripts/scaffold.test.mjs
```

测试在临时目录生成各类模板，检查文档链接、模板渲染、Git 忽略与冲突处理，并验证 Make 检查是否如实传递结果。通过表示脚手架行为符合预期，不表示任何生成项目的应用测试已通过。
