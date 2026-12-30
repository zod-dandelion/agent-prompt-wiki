(function () {
  "use strict";

  const DATA = window.__WIKI_DATA__;
  const STORAGE_THEME = "agent-wiki-theme";
  const STORAGE_MODE = "agent-wiki-read-mode";
  const STORAGE_NOTES = "agent-wiki-show-notes";

  const LEX_PAGE_SIZE = 40;
  const COMBO_CONSTRAINT = "仅作用于指定区域，不得牺牲首屏性能、可读性与对比度";
  const mobileMq = window.matchMedia("(max-width: 960px)");

  const state = {
    route: { view: "overview", docId: null, segId: null },
    readMode: localStorage.getItem(STORAGE_MODE) || (window.innerWidth < 960 ? "zh" : "split"),
    showAllNotes: localStorage.getItem(STORAGE_NOTES) === "true",
    docVariants: {},
    openFlips: {},
    openNotes: {},
    lexSource: "all",
    lexCategory: "全部",
    lexQuery: "",
    lexLimit: LEX_PAGE_SIZE,
    showAllLexCats: false,
    showAllExamples: false,
    openExamples: {},
    selectedTerms: [],
    resCategory: "全部",
    resQuery: "",
    openResPrompts: {},
    searchOpen: false,
    searchQuery: "",
    searchHits: [],
    searchActiveIndex: 0,
    lastFocusEl: null
  };

  function esc(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmt(str) {
    return esc(str).replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_THEME, theme);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.textContent = theme === "dark" ? "浅色" : "深色";
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME);
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
  }

  function flashButtonCopied(btn) {
    if (!btn) return;
    if (!btn.dataset.origLabel) {
      btn.dataset.origLabel = btn.textContent;
    }
    clearTimeout(btn._copyTimer);
    btn.classList.add("is-copied");
    btn.textContent = "✓ 已复制";
    btn._copyTimer = setTimeout(() => {
      btn.classList.remove("is-copied");
      btn.textContent = btn.dataset.origLabel || "复制";
    }, 1400);
  }

  async function copyText(text, label, triggerBtn) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      flashButtonCopied(triggerBtn);
      showToast("已复制：" + label);
    } catch (err) {
      showToast("复制失败，请手动选中复制");
    }
  }

  function getDocVariant(doc) {
    if (!doc) return "default";
    return state.docVariants[doc.id] || "default";
  }

  function getSegField(seg, field, variantKey) {
    if (variantKey && variantKey !== "default") {
      const v = seg.variants && seg.variants[variantKey];
      if (v && v[field] !== undefined) return v[field];
    }
    return seg[field];
  }

  function buildDocFullText(doc, lang, variantKey) {
    const activeVariant = variantKey || getDocVariant(doc);
    const pieces = doc.segments.map((seg, idx) => {
      const txt = getSegField(seg, lang === "en" ? "en" : "zh", activeVariant);
      const sep = seg.joinAfter !== undefined ? seg.joinAfter : (idx < doc.segments.length - 1 ? "\n\n" : "");
      return txt + sep;
    });
    const body = pieces.join("");
    if (lang === "en" && Array.isArray(doc.copyWrapper) && doc.copyWrapper.length === 2) {
      return doc.copyWrapper[0] + body + doc.copyWrapper[1];
    }
    return body;
  }

  function parseHash() {
    const raw = (window.location.hash || "#overview").replace(/^#/, "");
    const parts = raw.split("#");
    const path = parts[0] || "overview";
    const segId = parts[1] || null;
    if (path === "overview" || path === "") {
      return { view: "overview", docId: null, segId: null };
    }
    if (path === "lexicon") {
      return { view: "lexicon", docId: null, segId };
    }
    if (path === "resources") {
      return { view: "resources", docId: null, segId };
    }
    if (path === "tensions") {
      return { view: "tensions", docId: null, segId: null };
    }
    if (path.startsWith("doc/")) {
      const docId = path.slice(4);
      const exists = DATA.docs.some((d) => d.id === docId);
      if (exists) return { view: "doc", docId, segId };
    }
    return { view: "overview", docId: null, segId: null };
  }

  function navigate(hash) {
    window.location.hash = hash;
    closeSidebarMobile();
  }

  function syncSidebarState(open, restoreFocus) {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const menuBtn = document.getElementById("menuToggleBtn");
    if (!sidebar) return;
    if (mobileMq.matches) {
      const isOpen = !!open;
      sidebar.classList.toggle("open", isOpen);
      overlay?.classList.toggle("open", isOpen);
      sidebar.inert = !isOpen;
      sidebar.setAttribute("aria-hidden", String(!isOpen));
      menuBtn?.setAttribute("aria-expanded", String(isOpen));
      if (!isOpen && restoreFocus && menuBtn) {
        menuBtn.focus();
      }
    } else {
      sidebar.classList.remove("open");
      overlay?.classList.remove("open");
      sidebar.inert = false;
      sidebar.removeAttribute("aria-hidden");
      menuBtn?.setAttribute("aria-expanded", "false");
    }
  }

  function closeSidebarMobile(restoreFocus) {
    syncSidebarState(false, !!restoreFocus);
  }

  function renderSidebar() {
    const nav = document.getElementById("sidebarNav");
    if (!nav) return;

    const r = state.route;
    const isOverview = r.view === "overview";
    const isLexicon = r.view === "lexicon";
    const isResources = r.view === "resources";
    const isTensions = r.view === "tensions";

    let html = `
      <div class="nav-group">
        <div class="nav-group-label">总览</div>
        <button class="nav-item ${isOverview ? "active" : ""}" data-nav="#overview">
          <span class="nav-item-text">全局综述与决策表</span>
        </button>
        <button class="nav-item ${isTensions ? "active" : ""}" data-nav="#tensions">
          <span class="nav-item-text">关键张力与取舍</span>
          <span class="nav-count">${DATA.tensions.length}</span>
        </button>
      </div>

      <div class="nav-group">
        <div class="nav-group-label">提示词精读</div>
    `;

    for (const doc of DATA.docs) {
      const active = r.view === "doc" && r.docId === doc.id;
      html += `
        <button class="nav-item ${active ? "active" : ""}" data-nav="#doc/${esc(doc.id)}">
          <span class="nav-item-text">${esc(doc.title)}</span>
        </button>
      `;
    }

    html += `
      </div>
      <div class="nav-group">
        <div class="nav-group-label">词库与外挂参考</div>
        <button class="nav-item ${isLexicon ? "active" : ""}" data-nav="#lexicon">
          <span class="nav-item-text">精准术语词典</span>
          <span class="nav-count">${DATA.lexicon.length}</span>
        </button>
        <button class="nav-item ${isResources ? "active" : ""}" data-nav="#resources">
          <span class="nav-item-text">UI、动效与游戏资产参考库</span>
          <span class="nav-count">${(DATA.resources || []).length}</span>
        </button>
      </div>
    `;

    nav.innerHTML = html;
  }

  function renderBreadcrumb() {
    const el = document.getElementById("breadcrumb");
    if (!el) return;
    const r = state.route;
    if (r.view === "overview") {
      el.innerHTML = `<strong>全局综述</strong>`;
    } else if (r.view === "lexicon") {
      el.innerHTML = `<span>词库</span> / <strong>精准术语 (${DATA.lexicon.length})</strong>`;
    } else if (r.view === "resources") {
      el.innerHTML = `<span>参考库</span> / <strong>UI、动效与游戏资产 (${(DATA.resources || []).length})</strong>`;
    } else if (r.view === "tensions") {
      el.innerHTML = `<span>总览</span> / <strong>关键张力与取舍</strong>`;
    } else if (r.view === "doc") {
      const doc = DATA.docs.find((d) => d.id === r.docId);
      el.innerHTML = `<span>精读</span> / <strong>${esc(doc ? doc.title : "")}</strong>`;
    }
  }

  function docTitleById(id) {
    if (id === "lexicon") return `${DATA.lexicon.length} 词精准术语词典`;
    const doc = DATA.docs.find((d) => d.id === id);
    return doc ? doc.title : id;
  }

  function docTargetById(id) {
    return id === "lexicon" ? "#lexicon" : "#doc/" + id;
  }

  function renderOverview() {
    const ov = DATA.overview;
    const layersHtml = ov.layers
      .map((l) => {
        const chips = l.docIds
          .map(
            (id) =>
              `<a class="chip-link" href="${esc(docTargetById(id))}" data-nav="${esc(docTargetById(id))}">${esc(docTitleById(id))}</a>`
          )
          .join("");
        return `
          <div class="layer-col">
            <span class="layer-order">${esc(l.order)}</span>
            <div class="layer-name">${esc(l.name)}</div>
            <p class="layer-summary">${esc(l.summary)}</p>
            <div class="chip-row">${chips}</div>
          </div>
        `;
      })
      .join("");

    const patternsHtml = ov.commonPatterns
      .map((p) => {
        const refs = p.refs
          .map(
            (r) =>
              `<a class="chip-link" href="${esc(r.target)}" data-nav="${esc(r.target)}">${esc(r.label)}</a>`
          )
          .join("");
        return `
          <div class="pattern-item">
            <h3 class="pattern-title">${esc(p.title)}</h3>
            <p class="pattern-summary">${esc(p.summary)}</p>
            <p class="pattern-detail">${esc(p.detail)}</p>
            <div class="chip-row">${refs}</div>
          </div>
        `;
      })
      .join("");

    const checksHtml = ov.quickChecklist.elements
      .map(
        (c) => `
        <div class="check-item">
          <div class="check-num">${esc(c.num)}</div>
          <div class="check-name">${esc(c.name)}</div>
          <p class="check-desc">${esc(c.desc)}</p>
        </div>
      `
      )
      .join("");

    const matrixHtml = ov.decisionMatrix
      .map((row) => {
        const href =
          row.target ||
          (row.docId === "lexicon"
            ? "#lexicon"
            : row.docId === "resources"
            ? "#resources"
            : `#doc/${row.docId}`);
        return `
          <tr>
            <td><a href="${esc(href)}" data-nav="${esc(href)}"><strong>${esc(row.source)}</strong></a></td>
            <td data-label="定位"><span class="placement-tag">${esc(row.placement)}</span></td>
            <td data-label="适用场景">${fmt(row.whenToUse)}</td>
            <td data-label="禁用场景">${fmt(row.whenNotToUse)}</td>
            <td data-label="注意坑点">${fmt(row.keyPitfall)}</td>
          </tr>
        `;
      })
      .join("");

    return `
      <div class="view-stage">
        <header class="page-head">
          <h1 class="page-title">${esc(DATA.meta.title)}</h1>
          <p class="page-lead">${esc(ov.coreThesis)}</p>
        </header>

        <div class="section-header">
          <h2 class="section-title">五层协作结构</h2>
        </div>
        <div class="layers-strip">${layersHtml}</div>

        <div class="section-header">
          <h2 class="section-title">六条共性共识</h2>
        </div>
        <div class="patterns-grid">${patternsHtml}</div>

        <div class="section-header">
          <h2 class="section-title">${esc(ov.quickChecklist.title)}</h2>
        </div>
        <div class="checklist-rhythm">${esc(ov.quickChecklist.rhythm)}</div>
        <div class="checklist-grid">${checksHtml}</div>

        <div class="section-header">
          <h2 class="section-title">何时用哪份</h2>
        </div>
        <div class="table-wrap">
          <table class="matrix-table">
            <thead>
              <tr>
                <th>素材</th>
                <th>定位</th>
                <th>适用场景</th>
                <th>禁用场景</th>
                <th>注意坑点</th>
              </tr>
            </thead>
            <tbody>${matrixHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderDoc(docId) {
    const doc = DATA.docs.find((d) => d.id === docId);
    if (!doc) return `<p>未找到文档</p>`;

    const isBilingual = doc.mode === "bilingual";
    const mode = state.readMode;
    const hasWinSafe = doc.segments.some((s) => s.variants && s.variants.winSafe);
    const activeVariant = hasWinSafe ? getDocVariant(doc) : "default";

    const strengthsHtml = doc.strengths.map((s) => `<li>${fmt(s)}</li>`).join("");
    const pitfallsHtml = doc.pitfalls.map((p) => `<li>${fmt(p)}</li>`).join("");

    const variantSwitchHtml = hasWinSafe
      ? `<div class="segmented" role="tablist" aria-label="脚本兼容版本">
          <button class="seg-btn ${activeVariant === "default" ? "active" : ""}" data-doc-variant="default">通用原版</button>
          <button class="seg-btn ${activeVariant === "winSafe" ? "active" : ""}" data-doc-variant="winSafe">Windows 安全版</button>
        </div>`
      : "";

    let toolbarHtml = "";
    if (isBilingual) {
      toolbarHtml = `
        <div class="reader-toolbar">
          <div class="toolbar-left">
            <div class="segmented" role="tablist" aria-label="阅读模式">
              <button class="seg-btn ${mode === "split" ? "active" : ""}" data-read-mode="split">双栏</button>
              <button class="seg-btn ${mode === "zh" ? "active" : ""}" data-read-mode="zh">中文</button>
              <button class="seg-btn ${mode === "en" ? "active" : ""}" data-read-mode="en">英文</button>
            </div>
            ${variantSwitchHtml}
          </div>
          <div class="toolbar-right">
            <button class="btn btn-sm" id="toggleAllNotesBtn">${state.showAllNotes ? "收起批注" : "展开批注"}</button>
            <button class="btn btn-sm" id="copyFullEnBtn">复制英文</button>
            <button class="btn btn-sm btn-primary" id="copyFullZhBtn">复制中文</button>
          </div>
        </div>
      `;
    } else {
      toolbarHtml = `
        <div class="reader-toolbar">
          <span class="count-label">${esc(doc.countLabel || `${doc.segments.length} 章心法 · ${(doc.templates || []).length} 套模板`)}</span>
          <div class="toolbar-right">
            <button class="btn btn-sm" id="toggleAllNotesBtn">${state.showAllNotes ? "收起批注" : "展开批注"}</button>
            <button class="btn btn-sm btn-primary" id="copyFullZhBtn">${esc(doc.copyFullZhLabel || "复制全部心法")}</button>
          </div>
        </div>
      `;
    }

    const segmentsHtml = doc.segments
      .map((seg) => {
        const noteOpen = state.showAllNotes || !!state.openNotes[seg.id];
        const flipOpen = !!state.openFlips[seg.id];
        const segZh = getSegField(seg, "zh", activeVariant);
        const segEn = getSegField(seg, "en", activeVariant);
        const segNote = getSegField(seg, "note", activeVariant);

        let bodyHtml = "";
        if (!isBilingual) {
          bodyHtml = `
            <div class="clause-body mode-focus">
              <div class="pane-zh">${fmt(segZh)}</div>
            </div>
          `;
        } else if (mode === "split") {
          bodyHtml = `
            <div class="clause-body mode-split">
              <div class="pane-zh">${fmt(segZh)}</div>
              <div class="pane-en"><span class="pane-col-tag">EN${activeVariant === "winSafe" ? " · WIN SAFE" : ""}</span>${esc(segEn)}</div>
            </div>
          `;
        } else if (mode === "zh") {
          bodyHtml = `
            <div class="clause-body mode-focus">
              <div class="pane-zh">${fmt(segZh)}</div>
            </div>
            <div class="drawer-collapse ${flipOpen ? "open" : ""}" data-flip-drawer="${esc(seg.id)}">
              <div class="drawer-inner">
                <div class="inline-flip-drawer en-flip"><span class="pane-col-tag">EN${activeVariant === "winSafe" ? " · WIN SAFE" : ""}</span>${esc(segEn)}</div>
              </div>
            </div>
          `;
        } else {
          bodyHtml = `
            <div class="clause-body mode-focus">
              <div class="pane-en">${esc(segEn)}</div>
            </div>
            <div class="drawer-collapse ${flipOpen ? "open" : ""}" data-flip-drawer="${esc(seg.id)}">
              <div class="drawer-inner">
                <div class="inline-flip-drawer"><span class="pane-col-tag">中文</span>${fmt(segZh)}</div>
              </div>
            </div>
          `;
        }

        const flipBtnHtml =
          isBilingual && mode !== "split"
            ? `<button class="btn btn-sm btn-ghost" data-flip-seg="${esc(seg.id)}">${
                flipOpen ? "收起" : mode === "zh" ? "对照 EN" : "对照中文"
              }</button>`
            : "";

        const noteBtnHtml = segNote
          ? `<button class="btn btn-sm btn-ghost" data-note-seg="${esc(seg.id)}">${noteOpen ? "收起批注" : "批注"}</button>`
          : "";

        const copyButtonsHtml = isBilingual
          ? `<button class="btn btn-sm btn-ghost" data-copy-seg-en="${esc(seg.id)}">复制 EN</button>
             <button class="btn btn-sm btn-ghost" data-copy-seg-zh="${esc(seg.id)}">复制 ZH</button>`
          : `<button class="btn btn-sm btn-ghost" data-copy-seg-zh="${esc(seg.id)}">复制</button>`;

        return `
          <article class="clause-row ${doc.isCodeStyle ? "is-code-style" : ""}" id="${esc(seg.id)}" data-seg-id="${esc(seg.id)}">
            <div class="clause-head">
              <span class="clause-title">${esc(seg.label)}</span>
              <div class="clause-actions">
                ${flipBtnHtml}
                ${noteBtnHtml}
                ${copyButtonsHtml}
              </div>
            </div>
            ${bodyHtml}
            ${
              segNote
                ? `<div class="drawer-collapse ${noteOpen ? "open" : ""}" data-note-drawer="${esc(seg.id)}">
                    <div class="drawer-inner">
                      <div class="clause-note"><strong>批注</strong>${fmt(segNote)}</div>
                    </div>
                  </div>`
                : ""
            }
          </article>
        `;
      })
      .join("");

    let extrasHtml = "";
    if (doc.templates && doc.templates.length) {
      const tplHeading = doc.templatesHeading || `${doc.templates.length} 套即用模板`;
      const tplHtml = doc.templates
        .map(
          (t) => `
          <div class="template-item" id="${esc(t.id)}">
            <div class="template-head">
              <div>
                <h4 class="template-title">${esc(t.title)}</h4>
                <p class="template-use">${esc(t.useCase)}</p>
              </div>
              <button class="btn btn-sm" data-copy-tpl="${esc(t.id)}">复制</button>
            </div>
            ${t.dontUse ? `<p class="template-dont">慎用：${fmt(t.dontUse)}</p>` : ""}
            <blockquote class="template-quote">${esc(t.prompt)}</blockquote>
          </div>
        `
        )
        .join("");

      extrasHtml += `
        <div class="section-header">
          <h2 class="section-title">${esc(tplHeading)}</h2>
        </div>
        <div class="templates-grid">${tplHtml}</div>
      `;
    }

    if (doc.caseStudies && doc.caseStudies.length) {
      const casesHtml = doc.caseStudies
        .map(
          (c) => `
          <div class="case-item">
            <div class="case-head">
              <span class="case-author">${esc(c.author)}</span>
              <span class="case-tag">${esc(c.tag)}</span>
            </div>
            <p class="case-summary">${fmt(c.summary)}</p>
          </div>
        `
        )
        .join("");
      extrasHtml += `
        <div class="section-header">
          <h2 class="section-title">实战印证</h2>
        </div>
        <div class="cases-grid">${casesHtml}</div>
      `;
    }

    if (doc.leverageLadder && doc.leverageLadder.length) {
      const ladderHtml = doc.leverageLadder
        .map(
          (l) => `
          <div class="ladder-row">
            <span class="ladder-rank">${esc(l.rank)}</span>
            <span class="ladder-layer">${esc(l.layer)}</span>
            <span style="color:var(--ink-secondary)">${esc(l.desc)}</span>
          </div>
        `
        )
        .join("");
      extrasHtml += `
        <div class="section-header">
          <h2 class="section-title">约束杠杆排序</h2>
        </div>
        <div class="ladder-list">${ladderHtml}</div>
      `;
    }

    if (doc.bonusNotes && doc.bonusNotes.length) {
      const bonusHtml = doc.bonusNotes
        .map(
          (b) => `
          <div class="bonus-item">
            <h4 class="bonus-title">${esc(b.title)}</h4>
            <p class="bonus-body">${fmt(b.body)}</p>
          </div>
        `
        )
        .join("");
      extrasHtml += `
        <div class="section-header">
          <h2 class="section-title">延伸工具箱</h2>
        </div>
        <div class="bonus-list">${bonusHtml}</div>
      `;
    }

    return `
      <div class="view-stage">
        <header class="page-head">
          <div class="page-meta-line">${esc(doc.placementTag)} · ${esc(doc.category)} · ${esc(doc.sourceLabel)}</div>
          <h1 class="page-title">${esc(doc.title)}</h1>
          <div class="page-en-title">${esc(doc.enTitle)}</div>
          <p class="page-lead">${esc(doc.tldr)}</p>
        </header>

        <div class="critique-grid">
          <div class="critique-col">
            <h3><span class="critique-dot good"></span>亮点</h3>
            <ul>${strengthsHtml}</ul>
          </div>
          <div class="critique-col">
            <h3><span class="critique-dot warn"></span>慎用</h3>
            <ul>${pitfallsHtml}</ul>
          </div>
        </div>

        <div class="advice-line"><strong>用法：</strong>${fmt(doc.practicalAdvice)}</div>

        ${toolbarHtml}
        <div class="manuscript">${segmentsHtml}</div>
        ${extrasHtml}
      </div>
    `;
  }

  const CAT_CLASSES = {
    "游戏手感": "cat-feel",
    "界面体验": "cat-ux",
    "系统正确性": "cat-sys",
    "视觉风格": "cat-style",
    "光影与质感": "cat-light",
    "动画效果": "cat-anim",
    "鼠标交互": "cat-mouse",
    "滚动效果": "cat-scroll",
    "文字效果": "cat-text",
    "页面布局": "cat-layout",
    "操作与交互": "cat-action",
    "评测与防伪": "cat-eval",
    "架构与决策思维": "cat-think",
    "软件架构与代码解耦": "cat-arch",
    "高频经典设计模式": "cat-pattern",
    "接口设计与前后端契约": "cat-api",
    "数据库设计与查询优化": "cat-db",
    "高并发与缓存策略": "cat-cache",
    "前端工程与交互体验": "cat-fe",
    "系统可靠性与容错设计": "cat-rel",
    "安全合规与攻防底线": "cat-sec",
    "测试体系与质量保障": "cat-test",
    "可观测性与排障体系": "cat-obs",
    "Git 协作与交付运维": "cat-ops",
    "AI 编程与上下文控制": "cat-ai",
    "AI 原生 UI 与 Agent 组件": "cat-res-ai",
    "高频交互与无头组件": "cat-res-ui",
    "Web 交互动效与补间引擎": "cat-res-motion",
    "程序化视频与数学演示": "cat-res-video",
    "2D/3D 画布与图形导出": "cat-res-canvas",
    "零依赖原生 Web 能力": "cat-res-native",
    "AI 游戏与 3D 资产工具": "cat-res-game"
  };

  function catClass(cat) {
    return CAT_CLASSES[cat] || "cat-sys";
  }

  function getLexiconSourcePool() {
    if (state.lexSource === "all") return DATA.lexicon;
    return DATA.lexicon.filter((item) => item.sources.includes(state.lexSource));
  }

  function getFilteredLexicon() {
    const q = state.lexQuery.trim().toLowerCase();
    const pool = getLexiconSourcePool();
    return pool.filter((item) => {
      if (state.lexCategory !== "全部") {
        if (state.lexSource === "vibe85") {
          const cat = item.vibeCategory || item.category;
          if (cat !== state.lexCategory) return false;
        } else if (state.lexSource === "arch120") {
          const cat = item.archCategory || item.category;
          if (cat !== state.lexCategory) return false;
        } else if (state.lexSource === "core12" || state.lexSource === "think12") {
          if (item.category !== state.lexCategory) return false;
        } else {
          if (!(item.categories || [item.category]).includes(state.lexCategory)) return false;
        }
      }
      if (!q) return true;
      const hay = [
        item.en,
        item.zh,
        item.category,
        ...(item.categories || []),
        item.scenario,
        item.effect,
        item.vibeDesc || "",
        item.archDesc || "",
        item.promptExample
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function getOrderedCategoriesForSource() {
    const coreCats = ["游戏手感", "界面体验", "系统正确性"];
    const vibeCats = ["视觉风格", "光影与质感", "动画效果", "鼠标交互", "滚动效果", "文字效果", "页面布局", "操作与交互"];
    const thinkCats = ["评测与防伪", "架构与决策思维"];
    const archCats = [
      "软件架构与代码解耦",
      "高频经典设计模式",
      "接口设计与前后端契约",
      "数据库设计与查询优化",
      "高并发与缓存策略",
      "前端工程与交互体验",
      "系统可靠性与容错设计",
      "安全合规与攻防底线",
      "测试体系与质量保障",
      "可观测性与排障体系",
      "Git 协作与交付运维",
      "AI 编程与上下文控制"
    ];
    if (state.lexSource === "core12") return coreCats;
    if (state.lexSource === "vibe85") return vibeCats;
    if (state.lexSource === "think12") return thinkCats;
    if (state.lexSource === "arch120") return archCats;
    return archCats.concat(vibeCats, coreCats, thinkCats);
  }

  function countForCategory(pool, cat) {
    return pool.filter((item) => {
      if (state.lexSource === "vibe85") return (item.vibeCategory || item.category) === cat;
      if (state.lexSource === "arch120") return (item.archCategory || item.category) === cat;
      if (state.lexSource === "core12" || state.lexSource === "think12") return item.category === cat;
      return (item.categories || [item.category]).includes(cat);
    }).length;
  }

  function renderTermPreviewHtml(previewKey) {
    if (!previewKey) return "";
    const map = {
      bento: `<div class="lex-preview vp-bento" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`,
      glass: `<div class="lex-preview vp-glass" aria-hidden="true"><span>Frosted Glass</span></div>`,
      neumorph: `<div class="lex-preview vp-neumorph" aria-hidden="true"><span></span></div>`,
      clay: `<div class="lex-preview vp-clay" aria-hidden="true"><span></span></div>`,
      brutal: `<div class="lex-preview vp-brutal" aria-hidden="true"><span>HARD SHADOW</span></div>`,
      mesh: `<div class="lex-preview vp-mesh" aria-hidden="true"></div>`,
      aurora: `<div class="lex-preview vp-aurora" aria-hidden="true"></div>`,
      grain: `<div class="lex-preview vp-grain" aria-hidden="true"></div>`,
      halftone: `<div class="lex-preview vp-halftone" aria-hidden="true"></div>`,
      duotone: `<div class="lex-preview vp-duotone" aria-hidden="true"><span></span></div>`,
      glow: `<div class="lex-preview vp-glow" aria-hidden="true"><span></span></div>`,
      "inner-shadow": `<div class="lex-preview vp-inner-shadow" aria-hidden="true"><span></span></div>`,
      "layered-shadow": `<div class="lex-preview vp-layered-shadow" aria-hidden="true"><span></span></div>`,
      "backdrop-blur": `<div class="lex-preview vp-backdrop-blur" aria-hidden="true"><span>Blur Layer</span></div>`,
      "gradient-border": `<div class="lex-preview vp-gradient-border" aria-hidden="true"><span><em>Gradient Edge</em></span></div>`,
      chromatic: `<div class="lex-preview vp-chromatic" aria-hidden="true"><span>RGB</span></div>`,
      "hover-lift": `<div class="lex-preview vp-hover-lift" aria-hidden="true"><span>悬停抬升预览</span></div>`,
      "gradient-text": `<div class="lex-preview vp-gradient-text" aria-hidden="true"><span>Gradient Aa</span></div>`
    };
    return map[previewKey] || "";
  }

  function renderLexiconPagerHtml(filteredCount, shownCount) {
    if (filteredCount <= 0) return "";
    if (shownCount < filteredCount) {
      const remain = filteredCount - shownCount;
      const nextStep = Math.min(LEX_PAGE_SIZE, remain);
      return `
        <span class="count-label">已显示 ${shownCount} / ${filteredCount} 条</span>
        <div class="lex-pager-actions">
          <button class="btn btn-sm" id="lexLoadMoreBtn" type="button">加载更多 (+${nextStep})</button>
          <button class="btn btn-sm btn-ghost" id="lexShowAllBtn" type="button">显示全部 (${filteredCount})</button>
        </div>
      `;
    }
    if (filteredCount > LEX_PAGE_SIZE) {
      return `
        <span class="count-label">已显示全部 ${filteredCount} 条</span>
        <div class="lex-pager-actions">
          <button class="btn btn-sm btn-ghost" id="lexCollapseListBtn" type="button">收起至前 ${LEX_PAGE_SIZE} 条</button>
        </div>
      `;
    }
    return "";
  }

  function renderLexiconCardsHtml() {
    const filtered = getFilteredLexicon();
    const visible = filtered.slice(0, state.lexLimit);
    const metaEl = document.getElementById("lexMatchMeta");
    const pool = getLexiconSourcePool();
    if (metaEl) {
      metaEl.textContent = `${filtered.length} / ${pool.length}`;
    }
    return (
      visible
        .map((t) => {
          const isSelected = state.selectedTerms.includes(t.id);
          const exampleOpen = state.showAllExamples || !!state.openExamples[t.id];
          const displayCat =
            state.lexSource === "vibe85"
              ? t.vibeCategory || t.category
              : state.lexSource === "arch120"
              ? t.archCategory || t.category
              : t.category;
          const displayDesc =
            state.lexSource === "vibe85" && t.vibeDesc
              ? t.vibeDesc
              : state.lexSource === "arch120" && t.archDesc
              ? t.archDesc
              : t.effect;
          const isOverlap = t.sources.length > 1;
          const overlapLabel = t.sources.length >= 3 ? "三源重合" : isOverlap ? "双源重合" : "";

          return `
        <article class="term-card ${isSelected ? "is-selected" : ""}" id="${esc(t.id)}">
          <div class="term-head">
            <div class="term-title-line">
              <span class="term-en">${esc(t.en)}</span>
              <span class="term-zh">${esc(t.zh)}</span>
              ${overlapLabel ? `<span class="term-overlap">${overlapLabel}</span>` : ""}
            </div>
            <span class="cat-tag ${catClass(displayCat)}"><span class="cat-dot"></span>${esc(displayCat)}</span>
          </div>
          ${renderTermPreviewHtml(t.preview)}
          <p class="term-effect">${fmt(displayDesc)}</p>
          <div class="term-meta">场合：${esc(t.scenario)}</div>
          ${
            isOverlap && state.lexSource === "all" && t.vibeDesc
              ? `<div class="term-meta">交互：${esc(t.vibeDesc)}</div>`
              : ""
          }
          ${
            isOverlap && state.lexSource === "all" && t.archDesc
              ? `<div class="term-meta">架构：${esc(t.archDesc)}</div>`
              : ""
          }
          <div class="term-actions">
            <button class="btn btn-sm btn-ghost" data-copy-word="${esc(t.id)}">复制词</button>
            <button class="btn btn-sm ${isSelected ? "btn-primary" : "btn-ghost"}" data-select-term="${esc(t.id)}">${
              isSelected ? "✓ 已选" : "+ 选词"
            }</button>
            <button class="btn btn-sm btn-ghost" data-toggle-example="${esc(t.id)}">${
              exampleOpen ? "收起例句" : "例句"
            }</button>
          </div>
          <div class="drawer-collapse ${exampleOpen ? "open" : ""}" data-example-drawer="${esc(t.id)}">
            <div class="drawer-inner">
              <div class="drawer-prompt-band">
                <p><strong>例句：</strong>${fmt(t.promptExample)}</p>
                <button class="btn btn-sm" data-copy-term="${esc(t.id)}">复制</button>
              </div>
            </div>
          </div>
        </article>
      `;
        })
        .join("") || `<p style="color:var(--ink-muted)">没有匹配的术语。</p>`
    );
  }

  function renderLexicon() {
    const totalAll = DATA.lexicon.length;
    const totalArch = DATA.lexicon.filter((t) => t.sources.includes("arch120")).length;
    const totalVibe = DATA.lexicon.filter((t) => t.sources.includes("vibe85")).length;
    const totalCore = DATA.lexicon.filter((t) => t.sources.includes("core12")).length;
    const totalThink = DATA.lexicon.filter((t) => t.sources.includes("think12")).length;
    const pool = getLexiconSourcePool();
    const cats = getOrderedCategoriesForSource();

    let filterHtml = "";
    if (state.lexSource === "all" && !state.showAllLexCats) {
      const pills = [
        `<button class="filter-pill ${state.lexCategory === "全部" ? "active" : ""}" data-lex-cat="全部">全部 ${pool.length}</button>`
      ];
      if (state.lexCategory !== "全部") {
        const cnt = countForCategory(pool, state.lexCategory);
        pills.push(
          `<button class="filter-pill active" data-lex-cat="${esc(state.lexCategory)}">${esc(state.lexCategory)} ${cnt}</button>`
        );
      }
      pills.push(
        `<button class="filter-pill" id="toggleAllLexCatsBtn">全部分类 (${cats.length})</button>`
      );
      filterHtml = pills.join("");
    } else {
      const pills = [
        `<button class="filter-pill ${state.lexCategory === "全部" ? "active" : ""}" data-lex-cat="全部">全部 ${pool.length}</button>`,
        ...cats.map((c) => {
          const cnt = countForCategory(pool, c);
          return `<button class="filter-pill ${state.lexCategory === c ? "active" : ""}" data-lex-cat="${esc(c)}">${esc(c)} ${cnt}</button>`;
        })
      ];
      if (state.lexSource === "all") {
        pills.push(`<button class="filter-pill" id="toggleAllLexCatsBtn">收起分类</button>`);
      }
      filterHtml = pills.join("");
    }

    const filteredCount = getFilteredLexicon().length;
    const shownCount = Math.min(filteredCount, state.lexLimit);

    return `
      <div class="view-stage">
        <header class="page-head">
          <h1 class="page-title">精准术语词典</h1>
          <p class="page-lead">用准确名词直接锚定架构、交互或评测标准，减少含糊描述。选词后可在底部拼出组合提示词。</p>
        </header>

        <div class="controls-bar">
          <div class="segmented" role="tablist" aria-label="来源切换">
            <button class="seg-btn ${state.lexSource === "all" ? "active" : ""}" data-lex-source="all">全部 ${totalAll}</button>
            <button class="seg-btn ${state.lexSource === "arch120" ? "active" : ""}" data-lex-source="arch120">架构 ${totalArch}</button>
            <button class="seg-btn ${state.lexSource === "vibe85" ? "active" : ""}" data-lex-source="vibe85">视觉交互 ${totalVibe}</button>
            <button class="seg-btn ${state.lexSource === "core12" ? "active" : ""}" data-lex-source="core12">系统核心 ${totalCore}</button>
            <button class="seg-btn ${state.lexSource === "think12" ? "active" : ""}" data-lex-source="think12">分析思维 ${totalThink}</button>
          </div>
          <div class="toolbar-right">
            <button class="btn btn-sm" id="toggleAllExamplesBtn">${state.showAllExamples ? "收起例句" : "展开例句"}</button>
            <input class="search-input" id="lexSearchInput" type="search" placeholder="筛选术语、中文或场合..." value="${esc(state.lexQuery)}" />
          </div>
        </div>

        <div class="filter-row">
          <div class="filter-pills">${filterHtml}</div>
          <span class="count-label" id="lexMatchMeta">${filteredCount} / ${pool.length}</span>
        </div>

        <div class="lexicon-grid" id="lexGrid">${renderLexiconCardsHtml()}</div>
        <div class="lex-pager" id="lexPager">${renderLexiconPagerHtml(filteredCount, shownCount)}</div>
      </div>
    `;
  }

  function renderLexiconCardsOnly() {
    const grid = document.getElementById("lexGrid");
    if (grid) grid.innerHTML = renderLexiconCardsHtml();
    const pager = document.getElementById("lexPager");
    if (pager) {
      const filteredCount = getFilteredLexicon().length;
      const shownCount = Math.min(filteredCount, state.lexLimit);
      pager.innerHTML = renderLexiconPagerHtml(filteredCount, shownCount);
    }
  }

  function renderComposerBar() {
    const bar = document.getElementById("composerBar");
    if (!bar) return;
    if (state.route.view !== "lexicon" || state.selectedTerms.length === 0) {
      bar.classList.remove("open");
      return;
    }
    const items = state.selectedTerms
      .map((id) => DATA.lexicon.find((t) => t.id === id))
      .filter(Boolean);
    const vibeCount = items.filter((t) => (t.sources || []).includes("vibe85")).length;
    const warningHtml =
      vibeCount > 3
        ? `<div class="composer-guardrail" role="alert">提示：已选 ${vibeCount} 个视觉交互词（建议单页不超过 3 个，避免特效堆砌与性能损耗）。</div>`
        : "";
    const chipsHtml = items
      .map(
        (t) =>
          `<span class="composer-chip">${esc(t.en)}<button type="button" aria-label="移除 ${esc(t.en)}" data-remove-selected="${esc(t.id)}">&times;</button></span>`
      )
      .join("");
    bar.innerHTML = `
      ${warningHtml}
      <div class="composer-main">
        <div class="composer-chips">
          <span class="composer-label">已选 ${items.length}</span>
          ${chipsHtml}
        </div>
        <div class="composer-actions">
          <button class="btn btn-sm btn-ghost" id="clearSelectedTermsBtn">清空</button>
          <button class="btn btn-sm btn-primary" id="copyComboPromptBtn">复制组合提示词</button>
        </div>
      </div>
    `;
    bar.classList.add("open");
  }

  const RES_SHORT_CATS = {
    "零依赖原生 Web 能力": "原生 Web",
    "AI 原生 UI 与 Agent 组件": "AI 组件",
    "高频交互与无头组件": "交互组件",
    "Web 交互动效与补间引擎": "动效补间",
    "程序化视频与数学演示": "程序化视频",
    "2D/3D 画布与图形导出": "画布与导出",
    "AI 游戏与 3D 资产工具": "游戏与 3D"
  };

  function getFilteredResources() {
    const list = DATA.resources || [];
    const q = state.resQuery.trim().toLowerCase();
    return list.filter((r) => {
      if (state.resCategory !== "全部" && r.category !== state.resCategory) return false;
      if (!q) return true;
      const hay = `${r.name} ${r.category} ${r.url} ${r.stack} ${r.summary} ${r.bestFor} ${r.agentPrompt}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderResourceCardsHtml() {
    const filtered = getFilteredResources();
    const list = DATA.resources || [];
    const metaEl = document.getElementById("resMatchMeta");
    if (metaEl) {
      metaEl.textContent = `${filtered.length} / ${list.length}`;
    }
    return (
      filtered
        .map((r) => {
          const promptOpen = !!state.openResPrompts[r.id];
          const shortCat = RES_SHORT_CATS[r.category] || r.category;
          return `
        <article class="resource-card" id="${esc(r.id)}">
          <div class="term-head">
            <div class="term-title-line">
              <span class="term-en">${esc(r.name)}</span>
              ${r.isNative ? `<span class="resource-native-badge">零依赖原生</span>` : ""}
              <span class="resource-stack">${esc(r.stack)}</span>
            </div>
            <span class="cat-tag ${catClass(r.category)}"><span class="cat-dot"></span>${esc(shortCat)}</span>
          </div>
          <a class="resource-url" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.url)}</a>
          <p class="term-effect">${fmt(r.summary)}</p>
          <div class="term-meta">适用：${esc(r.bestFor)}</div>
          <div class="term-actions">
            <a class="btn btn-sm btn-ghost" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">打开</a>
            <button class="btn btn-sm btn-ghost" data-copy-res-url="${esc(r.id)}">复制链接</button>
            <button class="btn btn-sm" data-copy-res-prompt="${esc(r.id)}">复制指令</button>
            <button class="btn btn-sm btn-ghost" data-toggle-res-prompt="${esc(r.id)}">${promptOpen ? "收起指令" : "预览指令"}</button>
          </div>
          <div class="drawer-collapse ${promptOpen ? "open" : ""}" data-res-drawer="${esc(r.id)}">
            <div class="drawer-inner">
              <div class="drawer-prompt-band">
                <p>${fmt(r.agentPrompt)}</p>
              </div>
            </div>
          </div>
        </article>
      `;
        })
        .join("") || `<p style="color:var(--ink-muted)">没有匹配的参考库。</p>`
    );
  }

  function renderResources() {
    const list = DATA.resources || [];
    const cats = [
      "零依赖原生 Web 能力",
      "AI 原生 UI 与 Agent 组件",
      "高频交互与无头组件",
      "Web 交互动效与补间引擎",
      "程序化视频与数学演示",
      "2D/3D 画布与图形导出",
      "AI 游戏与 3D 资产工具"
    ];
    const filterHtml = [
      `<button class="filter-pill ${state.resCategory === "全部" ? "active" : ""}" data-res-cat="全部">全部 ${list.length}</button>`,
      ...cats.map((c) => {
        const cnt = list.filter((r) => r.category === c).length;
        return `<button class="filter-pill ${state.resCategory === c ? "active" : ""}" data-res-cat="${esc(c)}">${esc(RES_SHORT_CATS[c] || c)} ${cnt}</button>`;
      })
    ].join("");
    const filteredCount = getFilteredResources().length;

    return `
      <div class="view-stage">
        <header class="page-head">
          <h1 class="page-title">UI、动效与游戏资产参考库</h1>
          <p class="page-lead">Web 界面先用零依赖原生能力，确认无法实现后再挑 1 个对口前端库；做游戏与 3D 资产则按需接入开源 Agent Skill / 引擎，先核对依赖与示例资产许可边界。</p>
        </header>

        <div class="controls-bar">
          <div class="filter-pills">${filterHtml}</div>
          <div class="toolbar-right">
            <button class="btn btn-sm" id="copyAllResUrlsBtn">复制全部链接</button>
            <input class="search-input" id="resSearchInput" type="search" placeholder="搜索仓库名、URL 或用途..." value="${esc(state.resQuery)}" />
            <span class="count-label" id="resMatchMeta">${filteredCount} / ${list.length}</span>
          </div>
        </div>

        <div class="resources-grid" id="resGrid">${renderResourceCardsHtml()}</div>
      </div>
    `;
  }

  function renderResourceCardsOnly() {
    const grid = document.getElementById("resGrid");
    if (grid) grid.innerHTML = renderResourceCardsHtml();
  }

  function renderTensions() {
    const itemsHtml = DATA.tensions
      .map(
        (t) => `
        <article class="tension-item">
          <h2 class="tension-title">${esc(t.title)}</h2>
          <div class="tension-cols">
            <div class="tension-side">
              <div class="tension-side-label">${esc(t.leftSide.label)}</div>
              <p>${fmt(t.leftSide.claim)}</p>
            </div>
            <div class="tension-side">
              <div class="tension-side-label">${esc(t.rightSide.label)}</div>
              <p>${fmt(t.rightSide.claim)}</p>
            </div>
          </div>
          <div class="tension-synthesis"><strong>取舍：</strong>${fmt(t.synthesis)}</div>
        </article>
      `
      )
      .join("");

    return `
      <div class="view-stage">
        <header class="page-head">
          <h1 class="page-title">关键张力与取舍</h1>
          <p class="page-lead">不同心法看似冲突，其实分别对应不同阶段与试错成本。</p>
        </header>
        <div class="tensions-list">${itemsHtml}</div>
      </div>
    `;
  }

  function buildSearchIndex(query) {
    const q = query.trim().toLowerCase();
    const hits = [];
    for (const p of DATA.overview.commonPatterns) {
      const text = `${p.title} ${p.summary} ${p.detail}`;
      if (!q || text.toLowerCase().includes(q)) {
        hits.push({
          type: "共性原则",
          title: p.title,
          snippet: p.summary,
          target: p.refs[0] ? p.refs[0].target : "#overview"
        });
      }
    }
    for (const doc of DATA.docs) {
      const docText = `${doc.title} ${doc.enTitle} ${doc.tldr}`;
      if (!q || docText.toLowerCase().includes(q)) {
        hits.push({
          type: "精读",
          title: `${doc.title} (${doc.enTitle})`,
          snippet: doc.tldr,
          target: `#doc/${doc.id}`
        });
      }
      for (const seg of doc.segments) {
        const winSafe = seg.variants && seg.variants.winSafe;
        const hay = `${seg.label} ${seg.en} ${seg.zh} ${seg.note || ""} ${winSafe ? winSafe.en + " " + winSafe.zh : ""}`;
        if (q && hay.toLowerCase().includes(q)) {
          hits.push({
            type: doc.title,
            title: seg.label,
            snippet: seg.zh.slice(0, 140),
            target: `#doc/${doc.id}#${seg.id}`
          });
        }
      }
      if (doc.templates) {
        for (const tpl of doc.templates) {
          const hay = `${tpl.title} ${tpl.useCase} ${tpl.dontUse || ""} ${tpl.prompt}`;
          if (q && hay.toLowerCase().includes(q)) {
            hits.push({
              type: "模板",
              title: tpl.title,
              snippet: tpl.prompt,
              target: `#doc/${doc.id}#${tpl.id}`
            });
          }
        }
      }
      if (doc.caseStudies) {
        for (const cs of doc.caseStudies) {
          const hay = `${cs.author} ${cs.tag} ${cs.summary}`;
          if (q && hay.toLowerCase().includes(q)) {
            hits.push({
              type: "案例",
              title: `${cs.author} · ${cs.tag}`,
              snippet: cs.summary,
              target: `#doc/${doc.id}`
            });
          }
        }
      }
      if (doc.bonusNotes) {
        for (const bn of doc.bonusNotes) {
          const hay = `${bn.title} ${bn.body}`;
          if (q && hay.toLowerCase().includes(q)) {
            hits.push({
              type: "工具箱",
              title: bn.title,
              snippet: bn.body,
              target: `#doc/${doc.id}`
            });
          }
        }
      }
    }
    for (const t of DATA.lexicon) {
      const hay = `${t.en} ${t.zh} ${(t.categories || [t.category]).join(" ")} ${t.scenario} ${t.effect} ${t.vibeDesc || ""} ${t.archDesc || ""} ${t.promptExample}`;
      if (!q || hay.toLowerCase().includes(q)) {
        hits.push({
          type: t.category,
          title: `${t.en} — ${t.zh}`,
          snippet: t.effect,
          target: `#lexicon#${t.id}`
        });
      }
    }
    for (const r of DATA.resources || []) {
      const hay = `${r.name} ${r.category} ${r.url} ${r.stack} ${r.summary} ${r.bestFor} ${r.agentPrompt}`;
      if (!q || hay.toLowerCase().includes(q)) {
        hits.push({
          type: RES_SHORT_CATS[r.category] || r.category,
          title: `${r.name} (${r.stack})`,
          snippet: `${r.url} — ${r.summary}`,
          target: `#resources#${r.id}`
        });
      }
    }
    for (const ten of DATA.tensions) {
      const hay = `${ten.title} ${ten.leftSide.claim} ${ten.rightSide.claim} ${ten.synthesis}`;
      if (q && hay.toLowerCase().includes(q)) {
        hits.push({
          type: "张力与取舍",
          title: ten.title,
          snippet: ten.synthesis,
          target: "#tensions"
        });
      }
    }
    return hits.slice(0, 28);
  }

  function setSearchActiveIndex(idx, shouldScroll) {
    const hits = state.searchHits;
    if (!hits.length) {
      state.searchActiveIndex = 0;
      return;
    }
    const len = hits.length;
    const next = ((idx % len) + len) % len;
    state.searchActiveIndex = next;
    const list = document.getElementById("searchResults");
    if (!list) return;
    list.querySelectorAll(".search-hit").forEach((el, i) => {
      const active = i === next;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-selected", String(active));
      if (active && shouldScroll) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function renderSearchResults() {
    const list = document.getElementById("searchResults");
    if (!list) return;
    const hits = buildSearchIndex(state.searchQuery);
    state.searchHits = hits;
    state.searchActiveIndex = 0;
    if (!hits.length) {
      list.innerHTML = `<div style="padding:18px;color:var(--ink-muted);text-align:center;font-size:13px">没有匹配的内容</div>`;
      return;
    }
    list.innerHTML = hits
      .map(
        (h, i) => `
        <button class="search-hit ${i === 0 ? "is-active" : ""}" type="button" role="option" aria-selected="${i === 0 ? "true" : "false"}" data-hit-index="${i}" data-search-target="${esc(h.target)}">
          <div class="search-hit-top">
            <span>${esc(h.title)}</span>
            <span class="search-hit-type">${esc(h.type)}</span>
          </div>
          <div class="search-hit-snippet">${esc(h.snippet)}</div>
        </button>
      `
      )
      .join("");
  }

  function openSearchModal() {
    if (!state.searchOpen) {
      state.lastFocusEl = document.activeElement;
    }
    state.searchOpen = true;
    const modal = document.getElementById("searchModalBackdrop");
    const input = document.getElementById("searchModalInput");
    if (modal) modal.classList.add("open");
    renderSearchResults();
    if (input) {
      input.value = state.searchQuery;
      setTimeout(() => input.focus(), 20);
    }
  }

  function closeSearchModal(restoreFocus = true) {
    state.searchOpen = false;
    document.getElementById("searchModalBackdrop")?.classList.remove("open");
    if (restoreFocus && state.lastFocusEl && typeof state.lastFocusEl.focus === "function") {
      state.lastFocusEl.focus();
    }
  }

  function scrollToAnchor(segId) {
    if (!segId) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    setTimeout(() => {
      const el = document.getElementById(segId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        el.classList.remove("pulse-target");
        void el.offsetWidth;
        el.classList.add("pulse-target");
      }
    }, 40);
  }

  function ensureLexiconAnchorVisible(segId) {
    if (!segId) return;
    let filtered = getFilteredLexicon();
    let idx = filtered.findIndex((t) => t.id === segId);
    if (idx < 0 && DATA.lexicon.some((t) => t.id === segId)) {
      state.lexSource = "all";
      state.lexCategory = "全部";
      state.lexQuery = "";
      filtered = getFilteredLexicon();
      idx = filtered.findIndex((t) => t.id === segId);
    }
    if (idx >= state.lexLimit) {
      state.lexLimit = idx + 1;
    }
  }

  function renderView(shouldScroll) {
    state.route = parseHash();
    if (state.route.view === "lexicon" && state.route.segId) {
      ensureLexiconAnchorVisible(state.route.segId);
    }
    renderSidebar();
    renderBreadcrumb();

    const container = document.getElementById("mainContent");
    if (!container) return;

    const r = state.route;
    if (r.view === "overview") {
      container.innerHTML = renderOverview();
    } else if (r.view === "doc") {
      container.innerHTML = renderDoc(r.docId);
    } else if (r.view === "lexicon") {
      container.innerHTML = renderLexicon();
    } else if (r.view === "resources") {
      container.innerHTML = renderResources();
    } else if (r.view === "tensions") {
      container.innerHTML = renderTensions();
    }

    if (shouldScroll) {
      scrollToAnchor(r.segId);
    }
    renderComposerBar();
  }

  function bindGlobalEvents() {
    window.addEventListener("hashchange", () => {
      closeSidebarMobile(false);
      renderView(true);
    });

    if (typeof mobileMq.addEventListener === "function") {
      mobileMq.addEventListener("change", () => syncSidebarState(false, false));
    } else if (typeof mobileMq.addListener === "function") {
      mobileMq.addListener(() => syncSidebarState(false, false));
    }

    document.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        if (navBtn.tagName === "A") e.preventDefault();
        navigate(navBtn.getAttribute("data-nav"));
        return;
      }

      const modeBtn = e.target.closest("[data-read-mode]");
      if (modeBtn) {
        state.readMode = modeBtn.getAttribute("data-read-mode");
        localStorage.setItem(STORAGE_MODE, state.readMode);
        renderView(false);
        return;
      }

      const variantBtn = e.target.closest("[data-doc-variant]");
      if (variantBtn) {
        const docId = state.route.docId;
        if (docId) {
          state.docVariants[docId] = variantBtn.getAttribute("data-doc-variant");
          renderView(false);
        }
        return;
      }

      if (e.target.id === "toggleAllNotesBtn") {
        state.showAllNotes = !state.showAllNotes;
        localStorage.setItem(STORAGE_NOTES, String(state.showAllNotes));
        e.target.textContent = state.showAllNotes ? "收起批注" : "展开批注";
        document.querySelectorAll("[data-note-drawer]").forEach((drawer) => {
          const id = drawer.getAttribute("data-note-drawer");
          const open = state.showAllNotes || !!state.openNotes[id];
          drawer.classList.toggle("open", open);
          const btn = document.querySelector(`[data-note-seg="${id}"]`);
          if (btn) btn.textContent = open ? "收起批注" : "批注";
        });
        return;
      }

      if (e.target.id === "copyFullEnBtn") {
        const doc = DATA.docs.find((d) => d.id === state.route.docId);
        if (doc) {
          const variant = getDocVariant(doc);
          const labelSuffix = variant === "winSafe" ? "（Windows 安全版 · 英文）" : "（英文）";
          copyText(buildDocFullText(doc, "en", variant), doc.enTitle + labelSuffix, e.target);
        }
        return;
      }

      if (e.target.id === "copyFullZhBtn") {
        const doc = DATA.docs.find((d) => d.id === state.route.docId);
        if (doc) {
          const variant = getDocVariant(doc);
          const labelSuffix = variant === "winSafe" ? "（Windows 安全版 · 中文）" : "（中文）";
          copyText(buildDocFullText(doc, "zh", variant), doc.title + labelSuffix, e.target);
        }
        return;
      }

      const flipBtn = e.target.closest("[data-flip-seg]");
      if (flipBtn) {
        const id = flipBtn.getAttribute("data-flip-seg");
        const next = !state.openFlips[id];
        state.openFlips[id] = next;
        const drawer = document.querySelector(`[data-flip-drawer="${id}"]`);
        if (drawer) drawer.classList.toggle("open", next);
        flipBtn.textContent = next ? "收起" : state.readMode === "zh" ? "对照 EN" : "对照中文";
        return;
      }

      const noteBtn = e.target.closest("[data-note-seg]");
      if (noteBtn) {
        const id = noteBtn.getAttribute("data-note-seg");
        let next;
        if (state.showAllNotes) {
          state.showAllNotes = false;
          localStorage.setItem(STORAGE_NOTES, "false");
          document.querySelectorAll("[data-note-drawer]").forEach((d) => {
            const did = d.getAttribute("data-note-drawer");
            state.openNotes[did] = did !== id;
          });
          const masterBtn = document.getElementById("toggleAllNotesBtn");
          if (masterBtn) masterBtn.textContent = "展开批注";
          next = false;
        } else {
          next = !state.openNotes[id];
          state.openNotes[id] = next;
        }
        const drawer = document.querySelector(`[data-note-drawer="${id}"]`);
        if (drawer) drawer.classList.toggle("open", next);
        noteBtn.textContent = next ? "收起批注" : "批注";
        return;
      }

      const copySegEn = e.target.closest("[data-copy-seg-en]");
      if (copySegEn) {
        const doc = DATA.docs.find((d) => d.id === state.route.docId);
        const seg = doc?.segments.find((s) => s.id === copySegEn.getAttribute("data-copy-seg-en"));
        if (seg) {
          const variant = getDocVariant(doc);
          copyText(getSegField(seg, "en", variant), seg.label + (variant === "winSafe" ? " (EN · Win)" : " (EN)"), copySegEn);
        }
        return;
      }

      const copySegZh = e.target.closest("[data-copy-seg-zh]");
      if (copySegZh) {
        const doc = DATA.docs.find((d) => d.id === state.route.docId);
        const seg = doc?.segments.find((s) => s.id === copySegZh.getAttribute("data-copy-seg-zh"));
        if (seg) {
          const variant = getDocVariant(doc);
          copyText(getSegField(seg, "zh", variant), seg.label + (variant === "winSafe" ? " (Win)" : ""), copySegZh);
        }
        return;
      }

      const copyTpl = e.target.closest("[data-copy-tpl]");
      if (copyTpl) {
        const doc = DATA.docs.find((d) => d.id === state.route.docId);
        const tpl = doc?.templates?.find((t) => t.id === copyTpl.getAttribute("data-copy-tpl"));
        if (tpl) copyText(tpl.prompt, tpl.title, copyTpl);
        return;
      }

      const lexSourceBtn = e.target.closest("[data-lex-source]");
      if (lexSourceBtn) {
        state.lexSource = lexSourceBtn.getAttribute("data-lex-source");
        state.lexCategory = "全部";
        state.lexLimit = LEX_PAGE_SIZE;
        renderView(false);
        return;
      }

      const lexCat = e.target.closest("[data-lex-cat]");
      if (lexCat) {
        state.lexCategory = lexCat.getAttribute("data-lex-cat");
        state.lexLimit = LEX_PAGE_SIZE;
        renderView(false);
        return;
      }

      if (e.target.id === "lexLoadMoreBtn") {
        state.lexLimit += LEX_PAGE_SIZE;
        renderLexiconCardsOnly();
        return;
      }

      if (e.target.id === "lexShowAllBtn") {
        state.lexLimit = getFilteredLexicon().length;
        renderLexiconCardsOnly();
        return;
      }

      if (e.target.id === "lexCollapseListBtn") {
        state.lexLimit = LEX_PAGE_SIZE;
        renderLexiconCardsOnly();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (e.target.id === "toggleAllLexCatsBtn") {
        state.showAllLexCats = !state.showAllLexCats;
        renderView(false);
        return;
      }

      if (e.target.id === "toggleAllExamplesBtn") {
        state.showAllExamples = !state.showAllExamples;
        e.target.textContent = state.showAllExamples ? "收起例句" : "展开例句";
        document.querySelectorAll("[data-example-drawer]").forEach((drawer) => {
          const id = drawer.getAttribute("data-example-drawer");
          const open = state.showAllExamples || !!state.openExamples[id];
          drawer.classList.toggle("open", open);
          const btn = document.querySelector(`[data-toggle-example="${id}"]`);
          if (btn) btn.textContent = open ? "收起例句" : "例句";
        });
        return;
      }

      const toggleExBtn = e.target.closest("[data-toggle-example]");
      if (toggleExBtn) {
        const id = toggleExBtn.getAttribute("data-toggle-example");
        let next;
        if (state.showAllExamples) {
          state.showAllExamples = false;
          document.querySelectorAll("[data-example-drawer]").forEach((d) => {
            const did = d.getAttribute("data-example-drawer");
            state.openExamples[did] = did !== id;
          });
          const masterBtn = document.getElementById("toggleAllExamplesBtn");
          if (masterBtn) masterBtn.textContent = "展开例句";
          next = false;
        } else {
          next = !state.openExamples[id];
          state.openExamples[id] = next;
        }
        const drawer = document.querySelector(`[data-example-drawer="${id}"]`);
        if (drawer) drawer.classList.toggle("open", next);
        toggleExBtn.textContent = next ? "收起例句" : "例句";
        return;
      }

      const copyWordBtn = e.target.closest("[data-copy-word]");
      if (copyWordBtn) {
        const term = DATA.lexicon.find((t) => t.id === copyWordBtn.getAttribute("data-copy-word"));
        if (term) copyText(term.en, term.en, copyWordBtn);
        return;
      }

      const selectTermBtn = e.target.closest("[data-select-term]");
      if (selectTermBtn) {
        const id = selectTermBtn.getAttribute("data-select-term");
        const idx = state.selectedTerms.indexOf(id);
        const selected = idx < 0;
        if (selected) {
          state.selectedTerms.push(id);
        } else {
          state.selectedTerms.splice(idx, 1);
        }
        const card = document.getElementById(id);
        if (card) card.classList.toggle("is-selected", selected);
        selectTermBtn.classList.toggle("btn-primary", selected);
        selectTermBtn.classList.toggle("btn-ghost", !selected);
        selectTermBtn.textContent = selected ? "✓ 已选" : "+ 选词";
        renderComposerBar();
        return;
      }

      const removeSelectedBtn = e.target.closest("[data-remove-selected]");
      if (removeSelectedBtn) {
        const id = removeSelectedBtn.getAttribute("data-remove-selected");
        state.selectedTerms = state.selectedTerms.filter((x) => x !== id);
        renderLexiconCardsOnly();
        renderComposerBar();
        return;
      }

      if (e.target.id === "clearSelectedTermsBtn") {
        state.selectedTerms = [];
        renderLexiconCardsOnly();
        renderComposerBar();
        return;
      }

      if (e.target.id === "copyComboPromptBtn") {
        const items = state.selectedTerms
          .map((id) => DATA.lexicon.find((t) => t.id === id))
          .filter(Boolean);
        if (items.length) {
          const text =
            "请在本次设计、实现或评审中严格遵循/应用以下专业概念与工程约束：" +
            items.map((t) => `${t.en}（${t.zh}）`).join("、") +
            "。约束：" +
            COMBO_CONSTRAINT +
            "。";
          copyText(text, `组合提示词（${items.length} 词）`, e.target);
        }
        return;
      }

      const copyTerm = e.target.closest("[data-copy-term]");
      if (copyTerm) {
        const term = DATA.lexicon.find((t) => t.id === copyTerm.getAttribute("data-copy-term"));
        if (term) copyText(term.promptExample, term.en + " 例句", copyTerm);
        return;
      }

      const resCat = e.target.closest("[data-res-cat]");
      if (resCat) {
        state.resCategory = resCat.getAttribute("data-res-cat");
        renderView(false);
        return;
      }

      if (e.target.id === "copyAllResUrlsBtn") {
        const list = getFilteredResources();
        if (list.length) {
          copyText(list.map((r) => r.url).join("\n"), `${list.length} 条参考链接`, e.target);
        }
        return;
      }

      const copyResUrl = e.target.closest("[data-copy-res-url]");
      if (copyResUrl) {
        const item = (DATA.resources || []).find((r) => r.id === copyResUrl.getAttribute("data-copy-res-url"));
        if (item) copyText(item.url, item.name + " 链接", copyResUrl);
        return;
      }

      const copyResPrompt = e.target.closest("[data-copy-res-prompt]");
      if (copyResPrompt) {
        const item = (DATA.resources || []).find((r) => r.id === copyResPrompt.getAttribute("data-copy-res-prompt"));
        if (item) copyText(item.agentPrompt, item.name + " 指令", copyResPrompt);
        return;
      }

      const toggleResPrompt = e.target.closest("[data-toggle-res-prompt]");
      if (toggleResPrompt) {
        const id = toggleResPrompt.getAttribute("data-toggle-res-prompt");
        const next = !state.openResPrompts[id];
        state.openResPrompts[id] = next;
        const drawer = document.querySelector(`[data-res-drawer="${id}"]`);
        if (drawer) drawer.classList.toggle("open", next);
        toggleResPrompt.textContent = next ? "收起指令" : "预览指令";
        return;
      }

      const searchHit = e.target.closest("[data-search-target]");
      if (searchHit) {
        const target = searchHit.getAttribute("data-search-target");
        closeSearchModal(false);
        navigate(target);
        return;
      }
    });

    document.addEventListener("mousemove", (e) => {
      if (!state.searchOpen) return;
      const hit = e.target.closest("[data-hit-index]");
      if (!hit) return;
      const idx = Number(hit.getAttribute("data-hit-index"));
      if (Number.isInteger(idx) && idx !== state.searchActiveIndex) {
        setSearchActiveIndex(idx, false);
      }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "lexSearchInput") {
        state.lexQuery = e.target.value;
        state.lexLimit = LEX_PAGE_SIZE;
        renderLexiconCardsOnly();
      } else if (e.target.id === "resSearchInput") {
        state.resQuery = e.target.value;
        renderResourceCardsOnly();
      } else if (e.target.id === "searchModalInput") {
        state.searchQuery = e.target.value;
        renderSearchResults();
      }
    });

    document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      applyTheme(cur === "dark" ? "light" : "dark");
    });

    document.getElementById("openSearchBtn")?.addEventListener("click", openSearchModal);
    document.getElementById("searchModalBackdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "searchModalBackdrop") closeSearchModal(true);
    });

    document.getElementById("menuToggleBtn")?.addEventListener("click", () => {
      const sidebar = document.getElementById("sidebar");
      const nextOpen = !sidebar?.classList.contains("open");
      syncSidebarState(nextOpen, false);
      if (nextOpen) {
        setTimeout(() => document.getElementById("sidebarCloseBtn")?.focus(), 20);
      }
    });
    document.getElementById("sidebarCloseBtn")?.addEventListener("click", () => closeSidebarMobile(true));
    document.getElementById("sidebarOverlay")?.addEventListener("click", () => closeSidebarMobile(true));

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      const typing = tag === "INPUT" || tag === "TEXTAREA";
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        state.searchOpen ? closeSearchModal(true) : openSearchModal();
      } else if (state.searchOpen && e.key === "ArrowDown") {
        e.preventDefault();
        setSearchActiveIndex(state.searchActiveIndex + 1, true);
      } else if (state.searchOpen && e.key === "ArrowUp") {
        e.preventDefault();
        setSearchActiveIndex(state.searchActiveIndex - 1, true);
      } else if (state.searchOpen && e.key === "Enter") {
        const hit = state.searchHits[state.searchActiveIndex];
        if (hit) {
          e.preventDefault();
          closeSearchModal(false);
          navigate(hit.target);
        }
      } else if (!typing && e.key === "/") {
        e.preventDefault();
        openSearchModal();
      } else if (e.key === "Escape") {
        if (state.searchOpen) {
          e.preventDefault();
          closeSearchModal(true);
        } else if (mobileMq.matches && document.getElementById("sidebar")?.classList.contains("open")) {
          e.preventDefault();
          closeSidebarMobile(true);
        }
      }
    });
  }

  initTheme();
  bindGlobalEvents();
  syncSidebarState(false, false);
  renderView(true);
})();
