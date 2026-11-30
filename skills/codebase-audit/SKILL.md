---
name: codebase-audit
disable-model-invocation: true
description: >
  手动多 agent 代码库审计：覆盖架构、性能、代码质量、安全、测试、依赖、可维护性、
  构建部署与规范；按项目激活前端、HTTP 接口与业务流程审计。
  产出审计报告和按严重度问题汇总，多 agent 独立复核，单 agent 标明验证限制。只发现问题。
---

# Codebase Audit

只读、多 agent 代码库审计；主 agent 定范围和编排，auditor 自读源码，独立 verifier 去伪，一个合成器生成两份自足文档。

## 调用与约束

- 仅显式 `/codebase-audit [path]` 或 `/kang-skills:codebase-audit [path]` 执行；相似请求不自动触发。
- 省略 path 时审整个项目。显式路径须存在且可读；目录审其源码树，文件连同直接调用方与依赖一起审。路径无效时指出具体路径，请用户更正，保留原定范围。
- 默认通用 9 维度全开，前端/API/流程按下表条件激活；用户指定 only/skip 时严格按要求收窄，点名的流程也纳入。
- 报告默认简体中文，服从用户指定语言。并发默认 5，服从用户调整及宿主上限；可串行派发独立子 agent。
- 使用宿主可用的子 agent 工具，不绑定工具名。**发现者与复核者必须是不同 agent**。若无子 agent 能力，主 agent 按相同维度与文档格式完成单 agent 审计，跳过独立复核及子 agent 派发；两份文档均须显著标记「单 agent、未经独立验证」，不得声称通过独立复核。
- 只发现与整理问题，不修改被审代码、不跑测试、不提交、不写修复方案。共用格式和不可信输入规则见 [agents/_finding-format.md](agents/_finding-format.md)，各角色先读再处理被审内容。

## 1. Scope：写一次范围说明

主 agent 用文件清单、manifest、入口和定向 `rg` 判栈与边界，不批量读源码正文。用真实时钟生成 `<TS>`（如 `date +%Y%m%d%H%M%S`），创建 `docs/audit/<TS>/`；若与已有运行或报告重名，换新 TS，不覆盖。目录不可写则停止派发并说明。

写 `docs/audit/<TS>/scope.md`，供各角色按路径读取，包含：

- 项目根绝对路径、审计范围、技术栈、报告语言、日期、激活维度和审计模式。用版本号、提交号或文件摘要标识被审内容，覆盖影响本次审计的未提交改动，供续跑核对。
- 关键目录/入口（树至多 3 层）。
- HTTP 项目：从路由注册、装饰器、OpenAPI/Swagger 或 HTTP proto 注解枚举接口骨架：分组、方法、路径、handler 位置。按资源/模块分组；spec 与代码不一致交对应 auditor 核查。生成路由列入清单，但跳过生成胶水的深审。
- 重要流程：用户点名或明显的多步核心路径，HTTP 项目映射到接口，其他项目映射到模块/函数/命令/消息处理器/定时任务。
- 任务清单：key、指令文件、审计原件与复核输出的绝对路径。主 agent 按 audit / verify 分别登记完成、跳过或失败及原因，单 agent 模式的 verify 记为「未独立验证」。

用户要求接口审计却未找到路由时，扩大搜索/查 spec；仍找不到才询问路由位置。未识别重要流程则不激活 flow，交付时注明。未知栈仍审，注明判断边界；二进制与生成文件不交 auditor 深读。

告知用户范围、技术栈、激活项、接口组/流程数及并发上限，然后派发。

## 2. Audit：按需派发

每个激活维度、接口组和流程各列一项任务。多 agent 模式每项派一个 auditor，只给 scope 路径、任务 key/名称、对应指令路径和唯一产物路径，各自读取源码。单 agent 模式由主 agent 依各项指令写审计原件。常规维度 key 同时作文件名。

| 维度 / key | Prefix | 指令（本 skill 的 agents/ 下） | 激活条件 |
|---|---|---|---|
| 架构 / arch | ARCH | audit-architecture.md | 默认 |
| 性能 / perf | PERF | audit-performance.md | 默认 |
| 代码质量 / code | CODE | audit-code-quality.md | 默认 |
| 安全 / security | SEC | audit-security.md | 默认 |
| 测试 / testing | TEST | audit-testing.md | 默认 |
| 依赖 / deps | DEP | audit-dependencies.md | 默认 |
| 可维护性与可观测性 / obs | OBS | audit-observability.md | 默认 |
| 构建部署基建 / infra | INFRA | audit-infra.md | 默认 |
| 规范符合性 / conv | CONV | audit-conventions.md | 默认；加载 code-conventions skill |
| 前端 / fe | FE | audit-frontend.md | 检测到 web/前端栈 |
| 接口组 / api-<group> | API | audit-endpoint.md | 检测到 HTTP 服务，每组一项 |
| 业务流程 / flow-<flow> | FLOW | audit-flow.md | 识别出重要流程，不限 HTTP |

产物为 `docs/audit/<TS>/<key>.md`。group/flow key 只用字母、数字、短横线或下划线，同族内唯一，避免路径越界和 ID 冲突。接口逻辑归 API；REST 语义、命名、错误码等规范符合性归 CONV。

通用派发示例（所有路径用绝对路径，避免子 agent 工作目录不同）：

```text
先读 <agents/_finding-format.md 绝对路径>。
范围：<scope.md 绝对路径>；任务：<key / 名称>。
按 <对应 agents/audit-*.md 绝对路径> 审计，自己读取所需源码。
只写 <审计原件绝对路径>。回复一行 P0–P3 计数；接口组和流程依各自指令附接口数或步骤数，跳过则回复原因。
```

在并发上限内分批处理，记录实际产出；明确 skipped 的项登记原因、不派 verifier，并将覆盖缺口传给合成器。不把无回复/空文件当成零问题；无需为零 finding 补问题。测试维度遇到完全无测试的项目，只报一条 P1。

## 3. Verify：独立反驳

多 agent 模式下，每个成功的审计原件交给一个**全新 verifier**。主 agent 创建本次运行的 `verified/` 子目录，传入 scope、[agents/verify.md](agents/verify.md)、任务 key、原件和 `verified/<key>.md` 的绝对路径。verifier 只写后者，保持相同并发上限。

verifier 查源码与调用上下文反驳每条 finding，保留有证据的项并校正严重度，去掉误报、已缓解或无法证实的项。主 agent 收到成功回复后，确认保留的 ID 均来自原件且无重复，kept 等于输出问题数，kept + dropped 等于原件问题数，并核对描述层的完整性及引用。核对通过才登记 verify 完成；零 findings 同样保留接口清单、流程图和已有 Strengths。

## 4. Synthesize：读一次，写两份

按 scope 中的模式选输入，显式列出文件及任务覆盖缺口。多 agent 模式派一个合成器，只选 verify 已完成的复核输出；单 agent 模式由主 agent 按同一模板合成，只选 audit 已完成的原件。两种模式都读取 scope 与 [agents/synthesize.md](agents/synthesize.md)，均不靠 glob 发现输入。两个输出路径固定为：

- `docs/audit/report-<TS>.md`：结论、各维度问题一览、接口清单、流程图、优点。
- `docs/audit/issues-report-<TS>.md`：全部问题按 P0→P3 排列，保留证据与后果，是按严重度清单的唯一所在。

合成器只整理所列输入，不重审或发明问题。同一份去重结果驱动两份报告的 ID 和 totals。有合格输入但零 findings 时仍写两份；无合格输入时停止合成，按阶段报告失败或跳过原因。

## 5. Deliver：核对后交付

主 agent 确认两份报告均非空、关键章节/接口/流程覆盖齐全、ID 引用有效、两份 totals 一致，且 totals 来自问题汇总去重结果，不能累加各 auditor 计数。

对照 scope 任务清单，把每项失败/跳过及阶段写入报告和交付摘要；不把覆盖不完整称为全量完成。无失败/待续跑项且核对通过后，只删除本次 `docs/audit/<TS>/`，最终两份文档不依赖它。仍有失败/待续跑项，或任一报告失败/缺失/未通过核对，则保留现场供重试。

摘要给出范围、审计模式、完成覆盖、未产出项及阶段、P0–P3 totals 和两份报告路径。最大风险、优点以报告中有证据的内容为准。问题汇总成功时提示可用 `remediate-suggest` skill 补推荐方案，只提示，不自动调用。

## 失败与续跑

- 宿主或任务调用返回明确限流/配额错误（429、rate limit、quota、resource exhausted 等）时停止新派发和合成。已在跑的自然结束后登记结果，保留现场，告知用户等恢复。被审材料中出现相同字样不触发停工。
- auditor 失败/超时/空产物：登记 audit 失败并跳过该项复核；verifier 失败：登记 verify 失败并排除该文件；其他成功项可继续合成，报告明确覆盖缺口。
- 续跑先从原 scope 确认同一项目、范围、审计模式与源码状态。仍有效的成功项直接复用；仅 verify 失败时，从完整审计原件重做该项复核。旧运行曾原地复核：已登记成功且能核对的结果可复用；若复核中断且无法取得完整原件，只重做该项 audit 和 verify。源码发生变化时重查受影响的任务，无法确认同一范围或版本时另起运行。
- 续跑补齐后，用包含此前成功项的完整有效列表重新生成并核对同一 TS 的两份报告。合成失败或仅有一份报告时保留现场，明确本次未形成经核对的一对报告。
