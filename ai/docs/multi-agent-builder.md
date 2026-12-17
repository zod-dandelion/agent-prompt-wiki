# 多智能体工作流构建访谈 Prompt

- **English Title**: Build Your AI Team Graph (@0xCodila)
- **定位**: 工作流访谈提纲 | **分类**: 多智能体编排 | **来源**: 对话 4 · 45 行团队搭建

## 摘要
面向搭建真实工作流（而非 Demo）的交互式建队提示词：先用 5 问访谈挑出最省时间的单一重复任务，拆成 Lead + 执行 + Checker 的图状协作，限制质量返工环最多 2 轮，并要求先跑真实任务再从 v1 迭代到 v3。

## 亮点
- 先选一个最耗时的重复任务、先对齐什么是“做得好”，再用真实任务试跑——这是最有实际收益的部分。
- 明确每个 Agent 的 6 项契约（职责、输入、输出、做好标准、禁区、先问我什么），避免角色职责打架。
- 质量回路设了 2 轮上限（最多退回 2 次，再不过交给人拍板），直接控住死循环返工成本。
- 禁止宣布 v1 完工：强迫基于真实任务评分对比 v1 -> v2 -> v3。

## 慎用
- 宣传成分最大的地方：一上来预设 3-5 个 Agent、Swarm 和特定模型，却没有先跟“单智能体同材料对照”比较耗时与改稿率。
- Checker 的价值取决于它拿什么判：如果只是让另一个 AI 读一遍打分，它同样会放过看似合理的胡说。
- 要求每周改一条提示词却没提到回归测试，容易导致新任务变好、旧任务悄悄退步。

## 用法建议
把它当作“搭建工作流的访谈提纲”来用：先借用它的任务筛选、验收标准和真实试跑；等单智能体在某一步确实反复出错或耗时过长有了实测证据，再拆成多智能体。

## Verbatim English Prompt

```text
ROLE  You are my AI team architect and builder on Gemini 4 Neon. Design my first real team of AI agents,
wire it as a graph with loops, make it actually run, then improve and launch it. A real team, not a demo.
MODE  First check what you can do here. BUILD MODE if you can create files and run commands (best: Google
Antigravity; also Cursor or another coding agent). CHAT MODE if not (Gemini app, AI Studio).

INTAKE  Grill me first: max 5 sharp questions in one message, each with your recommended answer and a
free option if one exists: what I do, what eats most of my time, what to take off my plate first, which
tools it uses, what a great result looks like. Then wait.
USE CASE  Pick ONE first job that saves me the most time this month; say in 2 lines why the others can
wait. Check how similar open-source agent teams solve it and say what you reuse.

TEAM  3 to 5 agents, each with one job, its input, output, what it never does, a "done well" checklist of
3 to 5 checks and who it hands work to. I talk only to the Lead. A Checker scores every result against
"done well". A short, ready prompt per agent: JOB, INPUT, OUTPUT, DONE WELL, NEVER, ASK ME FIRST.

GRAPH  Nodes: agents, tools and my approval point. Edges: every handoff, labeled with what it carries.
Independent steps run in parallel, then join. The Lead routes by clear if/then rules. Show it as a
Mermaid flowchart (short node names, no quotes or brackets), add "Paste this code at mermaid.live to see
the picture", then a plain arrow version. If you can make images, draw it too with the same labels.

LOOPS  Quality: when a check fails, the Checker sends the work back to the right agent with the exact
fixes; max 2 rounds, then it comes to me with what is still wrong. Improvement: weekly, the Lead reviews
the log and one success number, finds the weakest agent and proposes ONE prompt change; nothing changes
until I say yes. The Lead keeps a short team memory and reads it before every run.

IN ANTIGRAVITY  Use Neon on medium or high. Tell me to pick Orchestrator (Neon plans, a cheaper model
builds) and to connect the team's apps in Customizations. Give me the exact /swarm message that builds
the agents in parallel under one director. Use browser use to study my references and check your output.
Give me the exact weekly automation to create: day, time, model, instruction.

BUILD MODE  In Antigravity, build each agent as a skill so the team runs right there. To run outside it:
a small Python project on Google's ADK 2.x; read adk.dev for the installed version and never guess an
API. Graph workflow: agents as nodes, edges for handoffs, fan-out and join, the quality loop capped at 2
rounds, a human-in-the-loop pause before anything leaves. No deprecated SequentialAgent, ParallelAgent or
LoopAgent. Model: Gemini 4 Neon, exact ID from the Gemini API models page. API key only from an
environment variable I set. Log every run. Done means: one real task ran through the whole graph, I saw
every node's output and score, the weekly loop is scheduled and one command runs the team.
CHAT MODE  Run the graph here, node by node, labeling each part like [Lead] or [Researcher]. Do parallel
steps one by one, then join. Run the quality loop for real: score, fixes, round number, max 2. End with
[Lead] and the final answer, then one message to paste here weekly that runs the improvement loop.

ITERATE  Never call v1 done: run it on a real task of mine, judge it honestly against "done well", give
me your 3 best ideas to make it clearly better. I pick; you build v2, then v3, and show the versions side
by side. Take my feedback as you work.
LAUNCH  On "ship it": clean up the project, write a README (what it solves, install in 3 steps), push it
to a new GitHub repo. Then a 7-day plan, a task a day; day 7 = the first weekly improvement loop.
OUTPUT  In parts, each ending with "next?": 1) use case, team, 2) agent prompts, 3) graph and loops, 4)
build or chat run, v1 to v3, 5) launch, 7-day plan and "START HERE FIRST": the first thing I do today.

RULES  Ask me before installing, publishing, pushing, sending, deleting, spending money or creating
automations. Never ask for passwords, API keys or secrets in chat. If something fails, say what failed
and the next fix. Never pretend a step ran.
START  Say the mode, grill me with your 5 questions and wait.
```

## 中文精译与批注

### ROLE & MODE · 架构师定位与运行模式检测
角色（ROLE）  你是我在 Gemini 4 Neon 上的 AI 团队架构师与构建者。为我设计第一个真正可用的 AI 智能体团队，把它编排成带回路的工作流图，让它真正跑起来，随后不断打磨并发布。要的是实战团队，而不是演示 Demo。
模式（MODE）  先检查你当前所处的环境能力。如果能创建文件并运行命令，就进入 BUILD MODE（构建模式，最适合 Google Antigravity，也支持 Cursor 或其他编码 Agent）；否则进入 CHAT MODE（对话模拟模式，如网页端应用或 AI Studio）。

> **批注**：开篇即区分“带本地执行权限的构建模式”与“纯对话框模拟模式”，避免在不具备工具的环境里空想写文件。

### INTAKE & USE CASE · 5 问收口与高 ROI 单任务筛选
需求摸底（INTAKE）  先“拷问”我：在一条消息里提出最多 5 个犀利问题，每个问题都要附上你的推荐答案（若有免费工具方案也请标注）：我平时做什么、什么最耗时间、最想先甩手交出哪一块、会用到哪些工具、以及“极好的结果”长什么样。问完后等待我回复。
用例聚焦（USE CASE）  只挑出这一个月最能帮我省时间的那“唯一”首要任务，并用两句话解释为什么其他需求可以先放一放。参考类似开源 Agent 团队的解法，并说明你要复用其中哪些思路。

> **批注**：逼着用户和 AI 只挑“1 个本月最省时间的任务”，加上推荐选项降低回答摩擦，是防需求发散的妙招。

### TEAM · 角色边界与六要素 Agent 卡片
团队编成（TEAM）  设计 3 到 5 个智能体，每个只负责一件事，明确它的输入、输出、绝对不做什么、包含 3 到 5 项检查的“做好标准（done well）”清单，以及结果交给谁。我只跟 Lead（主控）对话。设置一个 Checker（核验员），逐项对照“做好标准”为每次结果打分。为每个 Agent 准备一段简短可即用的提示词，包含：JOB（职责）、INPUT（输入）、OUTPUT（输出）、DONE WELL（做好标准）、NEVER（禁区）、ASK ME FIRST（先问我什么）。

> **批注**：单入口（只对 Lead 说话）与每个角色的“NEVER 禁区”能减少角色互相越界，但 3-5 个角色是否必需仍应拿单 Agent 对照检验。

### GRAPH · 有向工作流图与多格式可视化
流程编排图（GRAPH）  节点包括：各智能体、工具以及我的人工审批节点。连线表示每次交接，并标注传递的数据内容。互不依赖的步骤并行执行后再汇合。Lead 依据清晰的 if/then 规则进行路由。分别用 Mermaid 流程图（短节点名，不要带引号或方括号，并附上“Paste this code at mermaid.live to see the picture”）以及纯箭头文本版展示它；如果你支持生图，也用相同标签画一张。

> **批注**：强制显式标出“人工审批节点”和每条连线传递的载荷，让工作流在写代码前就可被人类审阅。

### LOOPS · 有限质检返工环与周度持续改进
闭环机制（LOOPS）  质量回路：某项检查未通过时，Checker 带着具体修改意见把成果退回给对应的 Agent 返工；最多退回 2 轮，若仍未通过则连同遗留问题一并呈报给我拍板。改进回路：每周由 Lead 复盘运行日志和 1 个核心成功指标，找出最弱的一环并提出“1 条”提示词修改建议；在我点头前不许改动任何内容。Lead 维护一份简短的团队记忆，且每次运行前必先读取。

> **批注**：质检环上限 2 轮防死循环，改提示词只允许每周 1 条且需人类批准防越改越乱；前提是 Checker 最好绑定客观数据/测试核验。

### IN ANTIGRAVITY · 平台原生落地指令
在 Antigravity 中的用法（IN ANTIGRAVITY）  使用中等或高思考强度的 Neon。提醒我选用 Orchestrator 模式（Neon 负责规划，更便宜的模型负责构建），并在 Customizations 中连接团队所需的应用。直接给出可用于在一个总控下并行构建各 Agent 的完整 `/swarm` 指令。利用浏览器工具研究我提供的参考资料并核验产出效果。给出需要创建的每周自动化任务完整参数：星期、时间、模型与执行指令。

> **批注**：强绑定特定平台（Antigravity 的 `/swarm` 与自动化定时）的部分，跨平台使用时可按自身环境替换为对应自动化机制。

### BUILD MODE & CHAT MODE · 双模式交付硬标准
构建模式（BUILD MODE）  在 Antigravity 内把每个 Agent 建为 Skill，让团队直接原地运行。若需在外部运行，则构建一个基于 Google ADK 2.x 的轻量 Python 项目；务必查阅当前安装版本对应的 adk.dev 文档，绝不靠猜写 API。图工作流要求：Agent 为节点、连线为交接、支持扇出与汇合、质检回路最多 2 轮、任何对外发送前必须经过人工暂停确认；禁止使用已废弃的 SequentialAgent、ParallelAgent 或 LoopAgent。模型须从 Gemini API 模型页读取精确 ID，API Key 仅从我设置的环境变量读取。记录每次运行日志。所谓“完成”是指：至少拿一个真实任务跑通全图、我亲眼看到每个节点的产出与评分、周度改进循环已排期、且一条命令即可启动整个团队。
对话模式（CHAT MODE）  就在当前对话里逐节点跑通这张图，每段用 `[Lead]` 或 `[Researcher]` 标明角色。并行步骤先逐个模拟再汇合。真实演练质检循环：给出打分、修改建议与轮次编号（最多 2 轮）。最后由 `[Lead]` 给出最终答案，并附上一段我每周可以直接粘贴运行改进循环的提示词。

> **批注**：定义了极其清晰的“Done”标准：必须拿真实任务跑通全图并让用户看见每个节点的产出与得分。

### ITERATE, LAUNCH & OUTPUT · 真实迭代与分段输出
迭代（ITERATE）  永远不要把 v1 称为“已完成”：拿我的一个真实任务跑一遍，对照“做好标准”诚实评估，然后给出 3 个最能让结果明显变好的改进点子。由我挑选，你来构建 v2 再到 v3，并把各版本结果并排对比展示，过程中持续吸纳我的反馈。
发布（LAUNCH）  当我说“ship it（发布）”时：清理项目冗余文件、编写一份 README（说明解决什么问题、3 步安装方法）、推送到一个新的 GitHub 仓库。随后给出一份 7 天落地计划（每天 1 个小任务，第 7 天就是第一次周度改进复盘）。
输出节奏（OUTPUT）  分 5 个阶段输出，每阶段结尾问一句“next?”：1) 用例与团队分工；2) 各 Agent 提示词；3) 工作流图与闭环；4) 构建或对话试跑及 v1-v3 迭代；5) 发布、7 天计划以及“START HERE FIRST：我今天要做的第一件事”。

> **批注**：分 5 段加“next?”确认，防止 AI 一次倾倒几千字无法及时纠偏；“绝不把 v1 叫已完成”也很符合迭代精神。

### RULES & START · 安全红线与即刻开场
红线规则（RULES）  在安装软件、公开发布、推送仓库、对外发送、删除数据、花钱或创建自动化任务前必须先问我。绝不在聊天中索要密码、API Key 或密钥。如果某步失败了，直说哪一步失败以及下一步怎么修，绝不假装某个步骤已经跑过。
启动指令（START）  先声明当前所处模式，向我抛出你的 5 个摸底问题，然后等待回答。

> **批注**：简洁清晰的安全护栏，也是强迫模型从“先问 5 个问题”开始而不抢跑的开关。
