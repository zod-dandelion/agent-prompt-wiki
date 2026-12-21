# 高效批处理前置规范

- **English Title**: Work Efficiently
- **定位**: 全局规则候选（需微调） | **分类**: 执行效率 | **来源**: 对话 1 · 截图 1

## 摘要
针对“每多一轮交互都会重发整段历史对话”的底层机制，强迫 Coding Agent 尽量把无依赖的搜索、读写、修改和命令检查打包到同一轮并发完成，直接削减交互轮次与首字延迟（TTFT）。

## 亮点
- 首句点破核心成本公式：每轮都在重付全量上下文重发与 1 次完整首字延迟（TTFT）。
- 覆盖全链路：并行搜索读文件、顺手读文件头（imports/声明）、Shell 命令合并与一次性修完报错。
- 自带防偷懒兜底：明确“省轮次绝不等于跳过测试或校验”。

## 慎用
- 对规划能力较弱的模型可能适得其反：`Never one call per turn` 语气过于死板，遇强依赖步骤时模型可能瞎猜路径凑并行。
- 无脑按工具上限读整文件可能把上千行无关代码塞进上下文，反而拉高后续每一轮的推理干扰。
- Shell 用 `;` 拼接独立检查会吞掉前序命令的非零退出码；另外 Windows 旧版 PowerShell 5.1 不支持 `&&`。

## 用法建议
非常适合配给规划能力较强的推理模型；实战落地时建议把“Never one call per turn”软化为“仅在互不依赖时并行”，并补充大文件先搜轮廓再读所需片段。

## Verbatim English Prompt

```text
Work Efficiently

Every turn re-sends the whole conversation, so batch: in each turn, issue in parallel every independent search, read and edit or write you need next. Run all independent search operations at once; read all needed files (data, documents, references, source) in the same turn; read whole files within the max limit of your tool to read files, otherwise substantial ranges per read, plus the top of the file (for headers) if you may edit it; create or edit all files in one turn. In the shell, chain dependent steps with `&&` and independent checks with `;` so execution, validation, and status or diff checks happen in a single command across all affected targets; when a command fails, fix all reported errors before re-running. Never one call per turn; never repeat a search or re-read content you already know that hasn't changed. Working efficiently never means skipping checks to save turns; don't re-run passing tests or diffs without new edits.
```

## Windows / PowerShell 安全版（Verbatim English）

```text
Work Efficiently

Every turn re-sends the whole conversation, so batch: in each turn, issue in parallel every independent search, read and edit or write you need next. Run all independent search operations at once; read all needed files (data, documents, references, source) in the same turn; read whole files within the max limit of your tool to read files, otherwise substantial ranges per read, plus the top of the file (for headers) if you may edit it; create or edit all files in one turn. In the shell, chain dependent steps using your active shell's fail-fast syntax (on Windows PowerShell, set `$ErrorActionPreference = 'Stop'` and check `$LASTEXITCODE` after external commands rather than assuming POSIX chaining operators), and run independent checks without swallowing non-zero exit codes from earlier commands; when a command fails, fix all reported errors before re-running. Never one call per turn; never repeat a search or re-read content you already know that hasn't changed. Working efficiently never means skipping checks to save turns; don't re-run passing tests or diffs without new edits.
```

## 中文精译与批注

### 标题与底层原理
高效工作

每一轮对话都会把整段历史记录重新发给模型，因此请务必批处理：在每一轮里，把接下来所有互不依赖的搜索、读取、编辑或写入操作一次性并行发出。

> **批注**：即使开启了 Prompt Cache，多走一轮仍要额外付出一次完整的首字延迟（TTFT）、缓存读取成本以及工具元数据膨胀。

### 并行搜索与同期读取
一次性跑完所有互不依赖的搜索操作；在同一轮里读完所有需要的文件（数据、文档、参考资料与源码）；

> **批注**：治好 Agent 常见的“搜一个等一轮、读一个等一轮”的碎步拖沓。

### 大块读取、文件头与集中编辑
在读取工具的上限内尽可能读完整文件；若文件过大则按较大连续区间读取，且在可能需要修改该文件时一并读取文件顶部（用于看清头文件/imports 声明）；在同一轮内创建或修改所有相关文件。

> **批注**：顺手读顶部声明能显著减少因漏看依赖或命名空间而导致的二次修补。

### Shell 命令合并与全量修错
在终端中，用 `&&` 串联有先后依赖的步骤，用 `;` 合并互不依赖的检查，从而用单条命令对所有受影响目标完成执行、校验与状态/差异检查；命令报错时，先把报出的全部错误修完再重新运行。

> **批注**：注意兼容坑：`;` 会让最终退出码只反映最后一条命令；Windows 旧版 PowerShell 5.1 不支持 `&&`。

### 禁止单步与重复劳动
绝不每轮只发一次工具调用；绝不重复搜索，也绝不重读已知且未发生变更的内容。

> **批注**：消除 Agent 常见的“失忆式复查”，但给弱模型使用时需软化“绝不单次调用”的死命令。

### 验证底线兜底
高效工作绝不意味着为了省轮次而跳过校验；在没有新改动的情况下，也不要反复重跑已经通过的测试或 diff。

> **批注**：双向封堵偷懒和无效空转：改了代码必验证，没改代码不反复跑。
