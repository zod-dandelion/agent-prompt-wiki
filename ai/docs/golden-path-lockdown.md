# 生产核心黄金路径锁定与形式化验证

- **English Title**: Lock Golden User Paths (@KingBootoshi)
- **定位**: 生产代码库加固专项 | **分类**: 生产护城河 | **来源**: @KingBootoshi 原推 · 附 @alexlavaee 形式化验证补充

## 摘要
把 @poteto 的“代码库即记忆”与 @alexlavaee 的形式化验证落成一套 7 步可执行工程提示词：先盘点全部黄金用户路径并收口唯一真相，再逐条补齐 TLA+ 状态机规格、防真空为真的破损反例配置、漂移锁、路径定向 E2E/Fuzz 测试与不可绕过的 CI 护栏，最后把 AGENTS.md 瘦身成一张轻地图。

## 亮点
- 第 3 步“为每份规格配一个必须失败的破损配置（broken config）”直接封杀真空为真（vacuously true）假通过，并加漂移锁（drift lock）防止代码改了规格不更新。
- 第 4 步用“变更文件 -> 黄金路径”映射实现增量定向跑测，做到破坏核心路径必挂 CI、改动非核心路径依然飞快。
- 第 6 步直接堵死 Agent 作弊通道：禁用注释（disable comments）、跳过测试、私改护栏配置和绕过参数全部触发 CI 失败，且每条报错都直接给出修法。
- 明确以“主控 Agent 拆分子 Agent 按路径并行审计”为执行姿势，最终把可机检规则全部移出 `AGENTS.md`。

## 慎用
- 工程投入很重：TLA+ 状态机建模与漂移锁适合计费、注册、权限、核心状态流转等高风险主链路，切忌硬套到早期草稿或简单 CRUD 页面。
- 不可绕过的护栏文件如果没配人类 CODEOWNERS 审批白名单，连团队正常升级 Lint 配置也会被自己的 CI 拦死。
- 种子数据库上的端到端测试若隔离不良容易引入偶发抖动（flaky），反噬研发迭代速度。

## 用法建议
发给具备子 Agent 编排能力的“项目主控（Project Lead）”在已有线上用户的成熟项目里分阶段推进；先落第 1、2、4、6、7 步，最核心的状态机再补第 3 步形式化验证。

## Verbatim English Prompt

```text
Goal: Lock this codebase's golden user paths so any future change is proven not to break them.

Success means:
- Every golden path is listed in one registry with its owner files
- Each path has a formal spec, tests that tie the spec to the real code, and one end-to-end test
- A short set of core ADRs states the laws
- Lint and CI enforce those laws, and no agent can skip them
- AGENTS.md is one lean file that points at all of it

Stop when: a change that breaks a golden path fails CI by itself, and a change that touches none of them stays fast.

1. Audit. Read the code and list the golden user paths: the flows that must always work (signup, onboarding, the core loop, billing, each core module). For each, name the entry point, the state it changes, the files that own it, and the tests it has today. One agent per path. Report the gaps before building.

2. One core truth. Find every duplicate path, helper or source of truth on a golden path and move callers onto one owner. Delete what it replaces.

3. Formal verification. Write a spec for each path's state machine (TLA+ and TLC, or the best fit for this stack). Add a broken config per spec that must fail, to prove the check catches bugs. Add a drift lock: a file maps each spec to the code it models, and CI blocks a change to that code with no spec update. Where the path writes to a database, record real writes in tests and check them against the spec.

4. Tests. Give each path one end-to-end test on a seeded database. Map changed files to paths so a change runs only the tests for the paths it touches, plus one full run for changes to the core. Add fuzz tests at every input boundary (prompt, query and logic injection) and prove valid input still passes.

5. ADRs. Write the base laws: one canonical path, one owner per concept, golden paths change only with their proofs passing, the linter is unbypassable.

6. Enforce in code. Turn each ADR into a lint rule (oxlint, ast-grep, or this stack's tools) and a CI check. Make the guards unskippable: CI fails on disable comments, skipped tests, edited guard configs and bypass flags, and the guard files are protected paths too. Every failure message names the fix.

7. AGENTS . md - Rewrite it as one lean file: what done looks like, the golden path registry, the commands to run, where the ADRs live. Write it as the path to follow. Move every rule a machine can check out of prose and into code.
```

## 中文精译与批注

### 目标、完成标准与停止条件
目标：锁定本代码库的核心黄金用户路径（golden user paths），确保未来任何代码改动都有客观证据证明不会破坏它们。

成功的定义：
- 每一条黄金路径及其归属文件都登记在同一份注册表中
- 每条路径都有形式化规格说明、将规格与真实代码绑定的测试，以及至少 1 条端到端测试
- 一组精简的核心架构决策记录（ADR）明确立下基本铁律
- Lint 与 CI 强制执行这些铁律，任何 Agent 都无法跳过
- `AGENTS.md` 精简为一份轻量化索引文件，指向上述全部护栏

停止条件：破坏黄金路径的改动会自动导致 CI 失败；不涉及黄金路径的改动则保持高速构建验证。

> **批注**：开篇即给出标准的 pstack 四要素：目标、可判定成功标准、正反两面停止条件（兼顾保护核心与不拖慢非核心开发）。

### 1. Audit · 按路径并行审计全仓缺口
1. 审计盘点（Audit）。通读代码库并列出所有黄金用户路径——那些任何时候都绝不能挂的关键流程（注册、新手引导、核心主循环、计费支付以及每个核心模块）。逐条标明：入口点、修改的状态、归属文件列表，以及现有测试覆盖情况。每条路径派一个独立子 Agent 负责。在动手改造前先汇报缺口清单。

> **批注**：先只读审计汇报缺口、一条路径配一个子 Agent，既保护上下文窗口又避免盲目开改。

### 2. One core truth · 合并重复路径并删掉旧代码
2. 收口唯一真相（One core truth）。找出黄金路径上每一处重复路径、重复辅助函数或重复数据源，把所有调用方统一迁移到唯一归属实现上，并直接删除被替代的旧代码。

> **批注**：不删旧路径就会出现“修了一处、另一条暗道还在漏”的双重真相问题。

### 3. Formal verification · 形式化规格、故意破损反例与漂移锁
3. 形式化验证（Formal verification）。为每条路径的状态机编写形式化规格（优先使用 TLA+ 与 TLC，或最契合当前技术栈的工具）。为每份规格配一个故意改坏的破损配置（broken config）并验证它必须报错失败，以证明检查器真的能抓出 Bug。加上漂移锁（drift lock）：用映射文件把每份规格与其建模的代码文件绑定，一旦代码改动而规格未同步更新，CI 直接拦截。只要路径涉及写数据库，就在测试里录制真实写入轨迹并对照规格校验合法性。

> **批注**：三大亮点：破损反例防 `vacuously true`、漂移锁防文档与代码脱节、录制真实 DB 写入轨迹打通模型检验与真实代码。

### 4. Tests · 种子库端到端、增量映射与边界 Fuzz 测试
4. 增量与边界测试（Tests）。在预先填充好种子数据的数据库上为每条路径配 1 条端到端测试。建立“变更文件 -> 受影响路径”的映射关系，使每次改动只跑受影响路径的测试；仅当改动触及核心基础层时才触发全量回归。在每个输入边界（提示词、数据库查询、业务逻辑注入面）补充模糊测试（Fuzz），同时证明合法输入依然能够正常通过。

> **批注**：@KingBootoshi 在追帖补充：这一步叠加 @poteto 的 `create-verification-skill` 效果尤佳。

### 5. ADRs · 立下四条不可动摇的工程基本法
5. 核心架构决策记录（ADRs）。写明四条基本铁律：唯一标准路径、每个概念只有唯一归属者、黄金路径只能在证明全部通过后变更、Linter 规则不可绕过。

> **批注**：ADR 不是长篇大论，而是把后续 Lint 和 CI 要强制执行的那几条“立法依据”写清楚。

### 6. Enforce in code · 堵死 Agent 绕过检查的一切后门
6. 在代码中强制执行（Enforce in code）。把每条 ADR 落成一条 Lint 规则（如 `oxlint`、`ast-grep` 或本技术栈对应工具）和一道 CI 检查。让护栏彻底不可跳过：只要出现禁用注释（disable comments）、被跳过的测试、私自篡改护栏配置或绕过参数，CI 一律判负失败，且护栏配置文件自身也划入受保护路径。每一条报错信息都必须直接写明修复办法。

> **批注**：极高实战价值：很多 Agent 会在测试或 Lint 不过时偷偷加 `// eslint-disable` 或 `test.skip`，这一步直接堵死所有逃生通道；最后一句“报错自带修法”能大幅减少 Agent 盲猜。

### 7. AGENTS.md · 瘦身成只指路的轻地图
7. 重写 `AGENTS.md`：把它瘦身成一份极简文件——写清什么是完成标准、黄金路径注册表在哪、该跑哪些命令、ADR 存放在哪。把它写成引导行动的路线图，把所有机器能检查出来的规则全部从文字描述迁进代码里。

> **批注**：与 @poteto 的《规则与 Skill 盲测瘦身审计》异曲同工：文档只留地图，铁律全沉进代码。

## 轻量个人 / 前端项目版模板

### 轻量黄金路径锁定（个人 / 前端项目版）
- 适用：个人工具、静态站点或中小前端项目：不强制上 TLA+/TLC 与复杂 ADR，用最小成本守住核心主链路
- 慎用：多人协作的高风险计费、权限或复杂分布式状态机（请改用上方完整 7 步生产版）

```text
目标：为当前个人/前端项目建立轻量防回归护栏（不上 TLA+/TLC 与复杂 ADR）。
1. 列出 3 条黄金用户路径：写明用户最高频、最不能坏的 3 条核心操作链路及各自负责的源码文件。
2. 跑真实端到端断言：每条路径用浏览器或自动化脚本真实点击/输入并回读结果（DOM、剪贴板、导出物或响应），给出明确 Pass/Fail 实跑证据。
3. 把重复坑固化成脚本：凡踩过两次的坑（数据缺字段、链接失效、隐私泄露、窄屏遮挡、构建漂移），直接写进 build/verify 校验脚本，不再只写文档口头提醒。
4. 精简入口说明：在 README 或 AGENTS.md 里只保留这 3 条路径清单和 1 条必跑校验命令，确保改坏核心路径时校验自动报错。
```

## 延伸工具箱

- **@KingBootoshi 编排与验证补充**：作者建议把这份提示词发给能够调度并行子 Agent 的「项目主控（Project Lead）」执行；第 4 步可叠加 @poteto 开源插件 `pstack` 中的 `create-verification-skill` 放大验证覆盖率。
- **@alexlavaee 形式化工具链 #1 · warpspec（极速模型检测）**：可尝试 `warpspec` 进行比 TLA+ 快至多约 4000 倍的模型检测；但因其检查器目前仍存在部分 Bug，实际工程中需保留回退到经典 `TLC` 校验的兜底通道。
- **@alexlavaee 形式化工具链 #2 · 代码内嵌前置/后置条件**：除了 `Lean`，可关注能直接在业务源码里声明前置条件与后置条件的形式化语言：`Verus`（Rust）、`F*/Pulse`（C/C#）、`LemmaScript`（TypeScript）。
- **@alexlavaee 形式化工具链 #3 · 经验测试与形式化互补**：实证测试依然不可替代，用来补齐形式化建模覆盖不到的环境与外部依赖缺口；随着核心模块逐步完成形式化证明，可以安全地淘汰部分已被证明覆盖的冗余旧测试。
