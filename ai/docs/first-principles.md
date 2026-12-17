# 第一性原理架构重思挑战

- **English Title**: First-Principles Engineering Challenge
- **定位**: 大重构专项（禁入全局） | **分类**: 架构重构 | **来源**: 对话 1 · 截图 2

## 摘要
专门用来打破 AI 做代码评审时“只在旧代码上修修补补”的锚定效应：强制先彻底理解需求，再假设现有代码从未存在，通过 7 个反问和 3 套极端竞争方案推演架构上限，并用隔离 PoC 的实测数据说话。

## 亮点
- 先吃透、再“失忆”：把模型从现有实现路径依赖里彻底拽出来。
- 强制给出极致简单、极致性能、生产理想 3 套竞争方案，迫使真实 Trade-off 充分暴露。
- 隔离 PoC + 9 个固定对比维度 + 禁止编造基准，堵死“张口快 10 倍”的幻觉。
- 明确允许得出“现有架构已是最佳解”的结论，防止为了推翻而硬找茬。

## 慎用
- 千万不能放进全局规则，否则日常改小需求它也想推翻架构。
- AI 看不见代码之外的历史隐性约束（切斯特顿的栅栏：历史脏数据、合规、跨团队兼容），容易把必要复杂度误判成多余负担。
- 隔离微型 PoC 往往省略了监控、权限、边界异常和真实生产流量特征，实测优势容易偏乐观。

## 用法建议
适合用于大版本重构评估、高技术债系统摸底或核心链路降本方案调研；运行前务必明确限定子系统目录范围并由熟悉业务历史的人复核隐性约束。

## Verbatim English Prompt

```text
First-Principles Engineering Challenge

Study this entire project until you deeply understand its purpose, functionality, requirements, architecture and technical constraints.

Now imagine the existing codebase never existed.

You know everything this project needs to accomplish, but you are not obligated to inherit any of its previous engineering decisions.

Your objective is to discover whether the same or better functionality can be achieved with significantly less complexity, fewer dependencies, lower operational costs and greater reliability.

Challenge every assumption

• What if the hardest problems in this project don't actually need to exist?
• What if entire subsystems could be replaced with a single, simpler mechanism?
• What if the underlying problem could be reformulated entirely?
• What if the most expensive operations could be eliminated rather than optimized?
• What if existing technologies already solve problems we are implementing manually?
• What if the fundamental assumptions behind this architecture are wrong?
• What capabilities could a different architecture unlock that are currently impossible?

Explore beyond the existing implementation

Research alternative approaches from established production systems, academic literature, modern technologies and other engineering disciplines.

Do not restrict yourself to the current technology stack, architecture or design patterns.

Develop three competing solutions:

1. Radical simplicity: Achieve the same functionality with the minimum necessary complexity.
2. Maximum performance: Rethink the system around performance, efficiency and scalability.
3. Production ideal: The architecture you would personally choose to build, ship and maintain.

Prove your ideas

Do not rely exclusively on theoretical reasoning.

Where possible, create isolated proofs of concept, run experiments and collect measurable evidence.

Compare each proposed solution against the existing implementation based on:

• Functional coverage
• Codebase complexity
• Performance and latency
• Resource consumption
• Infrastructure costs
• Reliability and security
• Maintainability
• Future extensibility
• Migration complexity

Final deliverable

Explain which existing engineering decisions are genuinely necessary, which are avoidable and which alternative approaches offer meaningful improvements.

Identify the highest-leverage architectural change and demonstrate why it is worth pursuing.

Provide a realistic migration strategy that preserves existing functionality and minimizes disruption.

Rules

Do not perform a conventional codebase audit.

Do not recommend changes simply because they are different.

Do not sacrifice functionality to achieve simplicity.

Do not fabricate benchmark results or claim untested improvements as facts.

Do not modify the original project. Conduct experiments in isolation.

If the existing architecture is genuinely the best approach, demonstrate why.

Your goal is not to produce a cleaner version of what already exists.

Your goal is to discover what becomes possible when years of accumulated engineering assumptions are removed.
```

## 中文精译与批注

### 开篇设定与“假设代码从未存在”
第一性原理工程挑战

深入研究整个项目，直到你透彻理解它的目标、功能、需求、架构与技术约束。

现在，假设现有的代码库从未存在过。

你清楚这个项目需要完成的全部目标，但你没有任何义务继承它此前的任何工程决策。

你的目标是探究：能否用显著更低的复杂度、更少的依赖、更低的运维成本和更高的可靠性，实现同等甚至更好的功能。

> **批注**：普通代码评审只敢建议“加缓存、抽函数”；这句“从未存在”强行解除历史实现带来的锚定偏见。

### 质疑底层假设（7 个核心反问）
质疑每一条前提假设

• 如果这个项目里最难的问题原本根本不需要存在呢？
• 如果整套子系统可以被单一、更简单的机制取代呢？
• 如果底层问题本身就可以被彻底重新定义呢？
• 如果开销最大的操作可以直接被消灭，而不是去优化它呢？
• 如果我们手写实现的问题，其实早已有现成成熟技术解决了呢？
• 如果支撑这套架构的根本前提本身就是错的呢？
• 如果换一种架构，能够解锁哪些当前架构下完全不可能实现的能力？

> **批注**：从“消灭问题”而非“局部优化”入手，把思考层次从代码实现拉升到问题重构。

### 跳出当前技术栈，构建 3 套竞争方案
跳出既有实现去探索

调研成熟生产系统、学术文献、现代技术以及其他工程学科中的替代方案。

不要把自己局限在当前的技术栈、架构或设计模式内。

构建三套相互竞争的方案：

1. 极致简单：用最小必要复杂度实现同等全部功能。
2. 极致性能：围绕性能、效率与可扩展性重新构想整个系统。
3. 生产理想解：如果由你亲自开发、上线并长期维护，你会选择的架构。

> **批注**：要求给出极端方案（极致简单 vs 极致性能）再收敛到生产理想解，避免模型吐出四平八稳的“正确废话”。

### 用隔离 PoC 与 9 维量化证据验证
用实证证明你的设想

不要仅仅依赖纯理论推导。

在可行范围内，创建隔离的概念验证（PoC）、运行实验并收集可量化的数据证据。

基于以下 9 个固定维度，将每套新方案与现有实现逐一对比：

• 功能覆盖度
• 代码库复杂度
• 性能与延迟
• 资源消耗
• 基础设施成本
• 可靠性与安全性
• 可维护性
• 未来可扩展性
• 迁移复杂度

> **批注**：固定 9 维对比表防止模型只挑新方案好看的指标吹捧而回避迁移成本与可靠性。

### 最终交付物与渐进迁移路线
最终交付内容

说明现有的哪些工程决策确有必要保留、哪些是可以避免的，以及哪些替代思路能带来实质性改进。

识别杠杆率最高的那一项架构改动，并论证为什么值得投入去做。

提供一份现实可行的迁移策略，确保既有功能不中断且把对业务的影响降到最低。

> **批注**：把“推倒重来”的思维实验安全拉回工程落地：找出最高杠杆切入点而非一口气全盘重写。

### 反盲从与沙箱隔离铁律
执行铁律

不要做常规的代码风格/质量审计。

不要仅仅因为方案“不一样”就建议改动。

不要以牺牲功能为代价来换取表面上的简单。

绝不编造基准测试数据，也不得把未经实测验证的改进说成既定事实。

严禁直接修改原项目代码，所有实验必须在隔离环境中进行。

如果现有架构确实就是最优解，请论证为什么它是最优解。

你的目标不是产出一个“更整洁版的现有系统”。

你的目标是去发现：当多年累积的工程假设被剥离之后，系统究竟能解锁哪些新的可能。

> **批注**：“允许现有架构胜出” + “严禁修改原项目”这两条护栏，是这份高耗能提示词不翻车的关键。
