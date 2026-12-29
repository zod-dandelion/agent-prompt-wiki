# 规则与 Skill 盲测瘦身审计

- **English Title**: Audit Unstructured Agent-Facing Text (@poteto)
- **定位**: 老仓库规则清扫与盲测 | **分类**: 规则瘦身 | **来源**: @poteto 原推 · 294万浏览 (via @SUOHA_AI 集合帖)

## 摘要
把“减少无用规则文本”从口号变成可复现的科学实验：先盘点并把可机械检查的条款转成类型/Lint/测试，再对剩余文本做 A（全量）/ B（仅领域）/ C（极简根规则）三组盲测消融，凡未达预注册收益门槛的文字一律删除。

## 亮点
- 把非结构化文本明确分成三类（复述代码直接删 / 可机械检查转代码后删 / 不可约简判断留待盲测），消除凭感觉拍脑袋。
- 引入科研级盲测消融：预注册淘汰规则、每组 3 次干净隔离复跑、审计 Transcript 查文件是否真被打开、独立评审模型盲评 Diff。
- 把复现失败模式转化为测试或 Lint，而不是再往文档里打新文字补丁，彻底打破规则膨胀死循环。

## 慎用
- 3 组 × 3 次独立复跑的 Token 与时间开销较大，只值得在规则文件已明显膨胀的中大型高频仓库运行。
- 挑出的 1–2 个代表性任务如果覆盖面太窄，可能误删只在特定边缘流程才起作用的极短关键提醒。
- 独立评审模型（Judge）如果未绑定客观自动化探针测试，仍可能偏好代码看起来更“整洁”而非真正修对的样本。

## 用法建议
当你怀疑仓库里堆积如山的 `AGENTS.md`、Skills 和 Cursor Rules 反而让 Agent 变笨时执行一次；建议把预注册淘汰规则明确写成可量化指标（通过率 + 耗时/轮次）。

## Verbatim English Prompt

```text
Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.

1. Inventory: list every doc, rule, and skill file, its byte size, and classify each claim into:
   - Restates code or types (delete)
   - Mechanically enforceable (convert into a linter, compiler check, typed API, or test, then delete the prose)
   - Irreducible judgment call (candidate to keep, only if concise)

2. Prune and enforce: move enforceable rules into CI/lints/tests first, delete the dead prose, and shrink root instructions to only what automated checks cannot catch.

3. Run a blinded ablation eval before keeping any remaining instructions/skills:
   - Pick 1 to 2 representative real tasks from this repo with an objective rubric and stress tests.
   - Pre-register a prune rule before running (for example: drop the larger text set unless its median beats the smaller set by at least 2 points).
   - Run 3 fresh isolated replicates per condition on clean commits that differ ONLY in the text under test:
     - A: full current instructions/skills
     - B: domain-only instructions
     - C: minimal root instructions only (0 skills/extra docs)
   - Audit transcripts for leaks (verify which files were actually opened vs just sitting in the system prompt).
   - Grade blinded diffs + built artifacts only (strip branch names, SHAs, and notes) using a separate judge model + automated probe tests.

4. Report the scorecard, which docs/skills were never opened, where extra text hurt or helped, and delete everything that fails the pre-registered prune rule. Turn any recurring failure modes into tests or lints, not new prose.
```

## 中文精译与批注

### 核心目标 · 拿实证检验文字是否配得上上下文窗口
审计本仓库中所有面向 Agent 的非结构化文本（`AGENTS.md`、Skills、Cursor Rules、架构/规范 Markdown 文档），尽可能用可执行代码、类型系统、Lint 规则和测试取而代之。随后用实证结果证明哪些文字真正配得上占用上下文窗口。

> **批注**：直接呼应 @poteto 的“文本负债观”：文字不是免费的，每多一行都要拿真实评测收益换门票。

### 1. Inventory · 全量盘点与三分法分类
1. 全量盘点（Inventory）：列出每一份文档、规则与 Skill 文件及其字节大小，并将其中每一条规则声明归入以下三类：
   - 只是复述代码或类型定义的内容（直接删除）
   - 可以用机械手段强制检查的内容（转化为 Linter、编译器检查、强类型 API 或自动化测试，随后删除原文字）
   - 无法继续约简的工程判断准则（仅在足够精简时作为待保留候选）

> **批注**：统计字节大小能直观暴露哪些规则文件正在悄悄吃掉每轮会话的上下文预算。

### 2. Prune and enforce · 先固化检查再删废话
2. 裁剪与固化（Prune and enforce）：先把可机器检查的规则迁入 CI、Lint 和测试中，删掉失效的文字说明，把根级指令压缩到仅保留自动化检查兜不住的部分。

> **批注**：顺序非常关键：先建自动防线、再删文字，绝不先裸删导致失守。

### 3. Blinded ablation eval · A/B/C 三组盲测消融实验
3. 在决定保留任何剩余指令/Skill 之前，运行一场盲测消融实验：
   - 从本仓库挑选 1 到 2 个具有代表性的真实任务，配上客观评分量表与压力测试。
   - 跑实验前先预注册淘汰门槛（例如：除非较大文本组的中位数得分比精简组至少高出 2 分，否则一律舍弃多出来的文本）。
   - 基于完全干净的隔离提交（除待测文本外其余代码完全一致），每个实验组独立跑 3 次全新会话：
     - A 组：当前全量指令与 Skills
     - B 组：仅保留领域相关指令
     - C 组：仅保留极简根指令（零 Skill / 零额外文档）
   - 审计运行日志排查信息泄露（核实 Agent 到底实际打开了哪些文件，哪些只是白白占着系统提示词）。
   - 剥离分支名、提交 SHA 与备注，由独立评审模型加上自动化探针测试仅针对盲评后的代码 Diff 与构建产物打分。

> **批注**：预注册门槛（pre-registered prune rule）防事后找借口留规则；审计 Transcript 能拆穿“写了 50KB 文档其实一次没打开过”的假象。

### 4. Scorecard & cleanup · 输出成绩单并严守淘汰线
4. 输出最终成绩单：列出哪些文档/Skill 从未被打开过、额外文本在哪些地方帮了忙或拖了后腿，并果断删掉所有未达预注册淘汰线的文本。把反复出现的失败模式转化为测试或 Lint 规则，而不是继续写新的提示词文章。

> **批注**：结尾与 @poteto 的“同一错误出现两次就升格为代码约束”完全闭环。

## 延伸工具箱

- **代码库瘦身工具参考 · NVIDIA NVlabs/nanolize**：开源仓库 https://github.com/NVlabs/nanolize（Apache-2.0）提供新项目防过度工程的 nano-skill 与老仓库精简重构的 nanolize 流程。无论是否选用该工具，核心方法值得复用：老项目先建立代码体积、测试覆盖与功能行为基线，在独立分支精简重构并通过自动化测试验证核心功能不丢；最后据实输出前后代码体积、Token 消耗（若可测）与测试结果，禁止虚构任何数据。
