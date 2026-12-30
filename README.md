# Agent 提示词与协作心法 Wiki

一套面向人类阅读与 AI 按需检索的双栖知识库：包含 9 篇中英精读与实战手册、225 条工程与交互精准术语、6 项原生 Web 能力、24 个前端参考库与 7 个 AI 游戏/3D 开源工具以及 5 组实战取舍。

## 在线入口

- **交互式网页版**：https://zod-dandelion.github.io/agent-prompt-wiki/
- **AI 总索引（`llms.txt`）**：https://zod-dandelion.github.io/agent-prompt-wiki/llms.txt

## 两种用法

- **人类阅读（在线或离线）**：直接访问在线网页版，或下载后在本地打开 `index.html`，支持双栏/单语切换、原位批注折叠、术语拼装组合提示词与 `Ctrl+K` 全站检索。
- **跨设备让 AI 使用**：
  - **网页版 AI**（Gemini / Claude / ChatGPT 等）：直接把 `https://zod-dandelion.github.io/agent-prompt-wiki/llms.txt` 发给 AI，让它先读索引再按当前任务按需抓取 `ai/` 下的单篇 Markdown（避免直接喂整份 `index.html` 撑爆上下文）。
  - **本机 Coding Agent**（Antigravity / Codex / Cursor）：克隆仓库到本地后，提示它先看 `llms.txt`，再按需读取对应的 `ai/docs/*.md`、`ai/lexicon/*.md` 或 `ai/resources.md`。

## 目录说明

- `src/data.json`：唯一数据源
- `src/template.html`、`src/styles.css`、`src/app.js`：前端源码（无构建工具依赖）
- `build.py`：单源编译出 `index.html`、`llms.txt` 和 `ai/` 下全部切片
- `verify.py`：完整性、锚点、外链与公开仓库隐私防泄检查

## 本地维护与自建托管说明

本仓库为公开只读仓库，仅仓库所有者拥有直接推送权限；如需基于本库二次定制，请先 **Fork** 到自己的 GitHub 账号下再做修改。

在本地修改 `src/` 下任意文件后，运行以下命令重新生成静态页面与 AI 切片：

```bash
python build.py && python verify.py
```

将更新推送到你自己仓库的 `main` 分支后，在 **Settings -> Pages -> Build and deployment** 中选择 **Deploy from a branch**，分支选 `main`、目录选 `/ (root)` 保存即可启用免费托管。
