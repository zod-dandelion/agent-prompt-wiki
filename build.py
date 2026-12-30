"""Build standalone single-file index.html from src/ assets with schema validation."""
from __future__ import annotations

import json
import pathlib
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT = ROOT / "index.html"
AI_DIR = ROOT / "ai"
LLMS_TXT = ROOT / "llms.txt"


def validate_data(data: dict) -> None:
    for key in ("meta", "overview", "docs", "lexicon", "resources", "tensions"):
        if key not in data:
            raise ValueError(f"Missing top-level key: {key}")

    docs_by_id = {d["id"]: d for d in data["docs"]}
    seg_ids_by_doc: dict[str, set[str]] = {}

    if len(data["docs"]) != 9:
        raise ValueError(f"Expected 9 docs, got {len(data['docs'])}")
    if len(data["tensions"]) != 5:
        raise ValueError(f"Expected 5 tensions, got {len(data['tensions'])}")

    for doc in data["docs"]:
        segs = doc.get("segments") or []
        if not segs:
            raise ValueError(f"Doc {doc['id']} has no segments")
        seg_ids = set()
        for s in segs:
            if not s.get("id") or not s.get("zh", "").strip():
                raise ValueError(f"Segment {s.get('id')} in {doc['id']} missing zh")
            if doc["mode"] == "bilingual" and not s.get("en", "").strip():
                raise ValueError(f"Bilingual segment {s['id']} in {doc['id']} missing en")
            seg_ids.add(s["id"])
        seg_ids_by_doc[doc["id"]] = seg_ids

    lex_ids = {t["id"] for t in data["lexicon"]}
    if len(data["lexicon"]) != 225:
        raise ValueError(f"Expected 225 lexicon terms, got {len(data['lexicon'])}")
    core_cnt = sum(1 for t in data["lexicon"] if "core12" in t.get("sources", []))
    vibe_cnt = sum(1 for t in data["lexicon"] if "vibe85" in t.get("sources", []))
    think_cnt = sum(1 for t in data["lexicon"] if "think12" in t.get("sources", []))
    arch_cnt = sum(1 for t in data["lexicon"] if "arch120" in t.get("sources", []))
    if core_cnt != 12 or vibe_cnt != 85 or think_cnt != 16 or arch_cnt != 120:
        raise ValueError(
            f"Unexpected lexicon source counts: core12={core_cnt}, vibe85={vibe_cnt}, think12={think_cnt}, arch120={arch_cnt}"
        )
    seen_en: set[str] = set()
    for t in data["lexicon"]:
        for req in ("id", "num", "en", "zh", "effect", "promptExample", "sources", "categories"):
            val = t.get(req)
            if not val or (isinstance(val, str) and not val.strip()):
                raise ValueError(f"Lexicon term {t.get('id')} missing {req}")
        ek = t["en"].lower()
        if ek in seen_en:
            raise ValueError(f"Duplicate lexicon term: {t['en']}")
        seen_en.add(ek)

    if len(data["resources"]) != 37:
        raise ValueError(f"Expected 37 resources (6 native + 24 web3p + 7 agent_tool), got {len(data['resources'])}")
    gate_prefix = "仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。"
    tool_gate_prefix = "接入前先阅读仓库 README / SKILL.md / AGENTS.md 与示例资产许可边界，确认本地运行依赖后再调用。"
    native_cnt = sum(1 for r in data["resources"] if r.get("isNative"))
    agent_tool_cnt = sum(1 for r in data["resources"] if r.get("kind") == "agent-tool")
    web_third_cnt = len(data["resources"]) - native_cnt - agent_tool_cnt
    if native_cnt != 6 or web_third_cnt != 24 or agent_tool_cnt != 7:
        raise ValueError(
            f"Expected native=6, web3p=24, agent_tool=7; got native={native_cnt}, web3p={web_third_cnt}, agent_tool={agent_tool_cnt}"
        )
    seen_urls: set[str] = set()
    for res in data["resources"]:
        for req in ("id", "num", "name", "category", "url", "summary", "bestFor", "agentPrompt"):
            val = res.get(req)
            if not val or (isinstance(val, str) and not val.strip()):
                raise ValueError(f"Resource {res.get('id')} missing {req}")
        if res.get("kind") == "agent-tool":
            if not res["agentPrompt"].startswith(tool_gate_prefix):
                raise ValueError(f"Agent tool resource {res.get('id')} missing agent-tool gate prefix")
        elif not res.get("isNative") and not res["agentPrompt"].startswith(gate_prefix):
            raise ValueError(f"Third-party resource {res.get('id')} missing native-first gate prefix")
        if res["url"] in seen_urls:
            raise ValueError(f"Duplicate resource URL: {res['url']}")
        seen_urls.add(res["url"])

    tpl_ids_by_doc = {
        d["id"]: {t["id"] for t in (d.get("templates") or []) if t.get("id")}
        for d in data["docs"]
    }
    for row in data["overview"]["decisionMatrix"]:
        target = row.get("target")
        if target and target.startswith("#doc/"):
            rest = target[5:]
            if "#" in rest:
                did, aid = rest.split("#", 1)
                valid_ids = seg_ids_by_doc.get(did, set()) | tpl_ids_by_doc.get(did, set())
                if did not in docs_by_id or aid not in valid_ids:
                    raise ValueError(f"Invalid decisionMatrix target: {target}")
            elif rest not in docs_by_id:
                raise ValueError(f"Invalid decisionMatrix doc target: {target}")

    # Validate cross-references in overview
    for layer in data["overview"]["layers"]:
        for did in layer["docIds"]:
            if did != "lexicon" and did not in docs_by_id:
                raise ValueError(f"Layer {layer['id']} references unknown docId: {did}")

    for pat in data["overview"]["commonPatterns"]:
        for ref in pat["refs"]:
            target = ref["target"]
            if target.startswith("#doc/"):
                rest = target[5:]
                if "#" in rest:
                    did, sid = rest.split("#", 1)
                    if did not in docs_by_id or sid not in seg_ids_by_doc[did]:
                        raise ValueError(f"Invalid ref target in {pat['id']}: {target}")
                elif rest not in docs_by_id:
                    raise ValueError(f"Invalid doc target in {pat['id']}: {target}")
            elif target.startswith("#lexicon#"):
                tid = target.split("#", 2)[2]
                if tid not in lex_ids:
                    raise ValueError(f"Invalid lexicon target in {pat['id']}: {target}")


def build() -> None:
    data_raw = (SRC / "data.json").read_text(encoding="utf-8")
    data = json.loads(data_raw)
    validate_data(data)

    styles = (SRC / "styles.css").read_text(encoding="utf-8")
    app_js = (SRC / "app.js").read_text(encoding="utf-8")
    template = (SRC / "template.html").read_text(encoding="utf-8")

    # Escape </ inside embedded JSON so </script> can never terminate the script block early
    safe_json = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    html = (
        template.replace("/*__STYLES__*/", styles)
        .replace("/*__DATA__*/", safe_json)
        .replace("/*__APP__*/", app_js)
    )

    OUT.write_text(html, encoding="utf-8", newline="\n")
    print(f"Built {OUT} ({OUT.stat().st_size} bytes)")
    build_ai_slices(data)


def _write_md(path: pathlib.Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.rstrip() + "\n", encoding="utf-8", newline="\n")


def _full_doc_en(doc: dict, variant: str = "default") -> str:
    pieces = []
    segs = doc["segments"]
    for idx, seg in enumerate(segs):
        sep = seg.get("joinAfter")
        if sep is None:
            sep = "\n\n" if idx < len(segs) - 1 else ""
        en_text = seg["en"]
        if variant != "default":
            v = (seg.get("variants") or {}).get(variant)
            if v and v.get("en"):
                en_text = v["en"]
        pieces.append(en_text + sep)
    body = "".join(pieces)
    wrapper = doc.get("copyWrapper")
    if isinstance(wrapper, list) and len(wrapper) == 2:
        return wrapper[0] + body + wrapper[1]
    return body


def build_ai_slices(data: dict) -> None:
    if AI_DIR.exists():
        shutil.rmtree(AI_DIR)
    AI_DIR.mkdir(parents=True, exist_ok=True)

    # 1. ai/overview.md
    ov = data["overview"]
    ov_lines = [
        f"# {data['meta']['title']} — 全局综述",
        "",
        f"> 更新日期：{data['meta']['updatedAt']} | 收录素材：{data['meta']['sourcesCount']}",
        "",
        ov["coreThesis"],
        "",
        "## 五层协作结构",
        "",
    ]
    for l in ov["layers"]:
        ov_lines.append(f"- **{l['order']} {l['name']} ({l['enName']})**：{l['summary']}")
    ov_lines.extend(["", "## 六条共性共识", ""])
    for p in ov["commonPatterns"]:
        ov_lines.append(f"- **{p['title']}**：{p['summary']} {p['detail']}")
    chk = ov["quickChecklist"]
    ov_lines.extend(["", f"## {chk['title']}", "", chk["rhythm"], ""])
    for c in chk["elements"]:
        ov_lines.append(f"- **{c['num']} {c['name']}**：{c['desc']}")
    ov_lines.extend([
        "",
        "## 何时用哪份（投放决策表）",
        "",
        "| 素材 | 定位 | 适用场景 | 禁用场景 | 注意坑点 |",
        "| --- | --- | --- | --- | --- |",
    ])
    for r in ov["decisionMatrix"]:
        ov_lines.append(
            f"| {r['source']} | {r['placement']} | {r['whenToUse']} | {r['whenNotToUse']} | {r['keyPitfall']} |"
        )
    _write_md(AI_DIR / "overview.md", "\n".join(ov_lines))

    # 2. ai/tensions.md
    ten_lines = ["# 关键张力与取舍", ""]
    for t in data["tensions"]:
        ten_lines.extend([
            f"## {t['title']}",
            f"- **{t['leftSide']['label']}**：{t['leftSide']['claim']}",
            f"- **{t['rightSide']['label']}**：{t['rightSide']['claim']}",
            f"- **取舍原则**：{t['synthesis']}",
            "",
        ])
    _write_md(AI_DIR / "tensions.md", "\n".join(ten_lines))

    # 3. ai/docs/<id>.md
    for doc in data["docs"]:
        d_lines = [
            f"# {doc['title']}",
            "",
            f"- **English Title**: {doc['enTitle']}",
            f"- **定位**: {doc['placementTag']} | **分类**: {doc['category']} | **来源**: {doc['sourceLabel']}",
            "",
            f"## 摘要",
            doc["tldr"],
            "",
            "## 亮点",
            *[f"- {s}" for s in doc["strengths"]],
            "",
            "## 慎用",
            *[f"- {p}" for p in doc["pitfalls"]],
            "",
            f"## 用法建议",
            doc["practicalAdvice"],
            "",
        ]
        if doc["mode"] == "bilingual":
            lang_hint = "xml" if doc["id"] == "crypto-trading-spec" else "text"
            d_lines.extend([
                "## Verbatim English Prompt",
                "",
                f"```{lang_hint}",
                _full_doc_en(doc),
                "```",
                "",
            ])
            if any((seg.get("variants") or {}).get("winSafe") for seg in doc["segments"]):
                d_lines.extend([
                    "## Windows / PowerShell 安全版（Verbatim English）",
                    "",
                    "```text",
                    _full_doc_en(doc, "winSafe"),
                    "```",
                    "",
                ])
            d_lines.extend([
                "## 中文精译与批注",
                "",
            ])
            for seg in doc["segments"]:
                d_lines.append(f"### {seg['label']}")
                d_lines.append(seg["zh"])
                if seg.get("note"):
                    d_lines.append(f"\n> **批注**：{seg['note']}")
                d_lines.append("")
        else:
            body_heading = doc.get("bodyHeading") or "完整心法"
            d_lines.extend([f"## {body_heading}", ""])
            for seg in doc["segments"]:
                d_lines.append(f"### {seg['label']}")
                d_lines.append(seg["zh"])
                if seg.get("note"):
                    d_lines.append(f"\n> **批注**：{seg['note']}")
                d_lines.append("")

        if doc.get("templates"):
            tpl_heading = doc.get("templatesHeading") or f"{len(doc['templates'])} 套即用模板"
            d_lines.extend([f"## {tpl_heading}", ""])
            for tpl in doc["templates"]:
                d_lines.append(f"### {tpl['title']}")
                d_lines.append(f"- 适用：{tpl['useCase']}")
                if tpl.get("dontUse"):
                    d_lines.append(f"- 慎用：{tpl['dontUse']}")
                d_lines.extend(["", "```text", tpl["prompt"], "```", ""])

        if doc.get("caseStudies"):
            d_lines.extend(["## 实战印证", ""])
            for cs in doc["caseStudies"]:
                d_lines.append(f"- **{cs['author']} ({cs['tag']})**：{cs['summary']}")
            d_lines.append("")

        if doc.get("leverageLadder"):
            d_lines.extend(["## 约束杠杆排序", ""])
            for lv in doc["leverageLadder"]:
                d_lines.append(f"- **{lv['rank']} {lv['layer']}**：{lv['desc']}")
            d_lines.append("")

        if doc.get("bonusNotes"):
            d_lines.extend(["## 延伸工具箱", ""])
            for bn in doc["bonusNotes"]:
                d_lines.append(f"- **{bn['title']}**：{bn['body']}")
            d_lines.append("")

        _write_md(AI_DIR / "docs" / f"{doc['id']}.md", "\n".join(d_lines))

    # 4. ai/lexicon/<source>.md (4 source slices)
    lex_sources = [
        ("arch120", "软件架构与工程术语（120 词）", "archCategory", "archDesc"),
        ("vibe85", "Vibe Coding 视觉与交互术语（85 词）", "vibeCategory", "vibeDesc"),
        ("core12", "工程与系统核心术语（12 词）", "category", "effect"),
        ("think12", "分析与批判思维术语（16 词）", "category", "effect"),
    ]
    for src_key, src_title, cat_field, desc_field in lex_sources:
        items = [t for t in data["lexicon"] if src_key in t.get("sources", [])]
        grouped: dict[str, list[dict]] = {}
        for t in items:
            cat = t.get(cat_field) or t["category"]
            grouped.setdefault(cat, []).append(t)
        l_lines = [f"# {src_title}", ""]
        for cat, cat_items in grouped.items():
            l_lines.extend([f"## {cat} ({len(cat_items)})", ""])
            for t in cat_items:
                desc = t.get(desc_field) or t["effect"]
                l_lines.append(f"- **`{t['en']}` ({t['zh']})**：{desc}")
                l_lines.append(f"  - 场合：{t['scenario']}")
                l_lines.append(f"  - 咒语例句：{t['promptExample']}")
            l_lines.append("")
        _write_md(AI_DIR / "lexicon" / f"{src_key}.md", "\n".join(l_lines))

    # 5. ai/resources.md
    res_grouped: dict[str, list[dict]] = {}
    for r in data["resources"]:
        res_grouped.setdefault(r["category"], []).append(r)
    native_cnt = sum(1 for r in data["resources"] if r.get("isNative"))
    agent_tool_cnt = sum(1 for r in data["resources"] if r.get("kind") == "agent-tool")
    web_third_cnt = len(data["resources"]) - native_cnt - agent_tool_cnt
    r_lines = [f"# 原生 Web 能力（{native_cnt}）、前端参考库（{web_third_cnt}）与游戏/3D 工具（{agent_tool_cnt}）", ""]
    for cat, cat_items in res_grouped.items():
        r_lines.extend([f"## {cat} ({len(cat_items)})", ""])
        for r in cat_items:
            if r.get("isNative"):
                kind = "零依赖原生"
            elif r.get("kind") == "agent-tool":
                kind = "开源 Agent 工具"
            else:
                kind = "第三方库"
            r_lines.extend([
                f"### {r['name']}（{kind}）",
                f"- URL: {r['url']}",
                f"- 技术栈: {r['stack']}",
                f"- 简介: {r['summary']}",
                f"- 适用: {r['bestFor']}",
                f"- 喂给 Agent 的指令: `{r['agentPrompt']}`",
                "",
            ])
    _write_md(AI_DIR / "resources.md", "\n".join(r_lines))

    # 6. Root llms.txt entrypoint (compact on-demand router)
    llms_lines = [
        f"# {data['meta']['title']}",
        "",
        f"> {data['meta']['subtitle']}。面向人类的交互网页请访问 `./index.html`；AI 助手请按当前任务只读取下方最相关的 1–2 个 Markdown 切片，切勿一次加载全部文件。",
        "",
        "## 核心综述与决策",
        "- [全局综述与投放决策表](./ai/overview.md): 五层协作架构、六条共性共识、四要素清单与何时用哪份的决策矩阵",
        "- [关键张力与取舍](./ai/tensions.md): 5 组表面矛盾心法的阶段边界与调和原则",
        "",
        f"## 提示词精读 ({len(data['docs'])})",
    ]
    for doc in data["docs"]:
        llms_lines.append(
            f"- [{doc['title']} ({doc['enTitle']})](./ai/docs/{doc['id']}.md): [{doc['placementTag']}] {doc['tldr']}"
        )
    llms_lines.extend([
        "",
        f"## 精准术语词典（去重总计 {len(data['lexicon'])} 词）",
        "- [软件架构与工程术语 (120 词)](./ai/lexicon/arch120.md): 解耦、设计模式、接口契约、数据库、高并发缓存、前端工程、容错、安全、测试、可观测性、运维与 AI 编程控制",
        "- [Vibe Coding 视觉与交互术语 (85 词)](./ai/lexicon/vibe85.md): 视觉风格、光影质感、动画、鼠标交互、滚动、文字、布局与操作交互",
        "- [工程与系统核心术语 (12 词)](./ai/lexicon/core12.md): 游戏手感、界面体验与系统正确性（含 vacuously true 与 linearizability）",
        "- [分析与批判思维术语 (16 词)](./ai/lexicon/think12.md): 评测防伪与架构决策思维（含 Goodhart's Law、Chesterton's Fence、Pre-mortem、Ladder of Inference 等）",
        "",
        f"## 原生 Web 能力、前端参考库与游戏/3D 工具 ({len(data['resources'])})",
        "- [6 项原生 Web 能力 + 24 个前端参考库 + 7 个 AI 游戏/3D 开源工具](./ai/resources.md): <dialog>、Popover、<details>、light-dark()、content-visibility: auto、View Transitions；Sonner、cmdk、Motion、Konva 等前端库；以及 agent-sprite-forge、Humanoit、Bob、MapSynth、Conceptual Smooth Rigging、dotta-experiments、flyaroundbkk 游戏与 3D Agent 工具",
    ])
    _write_md(LLMS_TXT, "\n".join(llms_lines))
    print(f"Built {LLMS_TXT} ({LLMS_TXT.stat().st_size} bytes) + AI slices under {AI_DIR}")


if __name__ == "__main__":
    try:
        build()
    except Exception as exc:
        print(f"BUILD FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
