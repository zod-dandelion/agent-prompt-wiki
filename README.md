# Agent 提示词与协作心法 Wiki

一套面向人类阅读与 AI 按需检索的双栖知识库：包含 8 篇中英精读、221 条工程与交互精准术语、14 个前端 UI/动效参考库以及 5 组实战取舍。

## 两种用法

- **人类阅读（离线或 GitHub Pages）**：直接打开 `index.html`，支持双栏/单语切换、原位批注折叠、术语拼装组合提示词与 `Ctrl+K` 全站检索。
- **跨设备让 AI 使用**：
  - **网页版 AI**（Gemini / Claude / ChatGPT 等）：直接把托管后的 `https://<你的用户名>.github.io/<仓库名>/llms.txt` 发给 AI，让它先读索引再按当前任务按需抓取 `ai/` 下的单篇 Markdown（避免直接喂 310 KB 的 `index.html` 撑爆上下文）。
  - **本机 Coding Agent**（Antigravity / Codex / Cursor）：克隆仓库到本地后，提示它先看 `llms.txt`，再按需读取对应的 `ai/docs/*.md`、`ai/lexicon/*.md` 或 `ai/resources.md`。

## 目录说明

- `src/data.json`：唯一数据源
- `src/template.html`、`src/styles.css`、`src/app.js`：前端源码（无构建工具依赖）
- `build.py`：单源编译出 `index.html`、`llms.txt` 和 `ai/` 下全部切片
- `verify.py`：完整性、锚点、外链与公开仓库隐私防泄检查

## 修改与发布

修改 `src/` 下任意文件后运行：

```bash
python build.py && python verify.py
```

推送到 GitHub 公开仓库后，在仓库 **Settings -> Pages -> Build and deployment** 中选择 **Deploy from a branch**，分支选 `main`、目录选 `/ (root)` 保存即可启用免费托管。
