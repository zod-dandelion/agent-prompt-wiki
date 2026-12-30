# 原生 Web 能力（6）、前端参考库（24）与游戏/3D 工具（7）

## 零依赖原生 Web 能力 (6)

### <dialog>（零依赖原生）
- URL: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
- 技术栈: HTML Native · Top Layer · Modal
- 简介: 浏览器原生模态/非模态对话框元素，内置顶层渲染（top layer）、页面惰性锁定、::backdrop 遮罩、Esc 关闭与焦点自动归还。
- 适用: 确认弹窗、表单弹窗、登录框或需要阻断背景交互的模态面板，替代手写 Portal 与焦点陷阱
- 喂给 Agent 的指令: `请优先使用原生 <dialog> 实现弹窗：通过 showModal() 或 command="show-modal" 打开，样式化 ::backdrop 并在 dialog:modal 与 dialog::backdrop 上设置 overscroll-behavior: contain 防背景穿透滚动；关闭按钮使用 <form method="dialog"> 或 command="close"，需要点外部关闭时渐进增强 closedby="any"。不要重复手写 role="dialog"、aria-modal 或焦点陷阱。`

### Popover（零依赖原生）
- URL: https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
- 技术栈: HTML Native · Top Layer · Light Dismiss
- 简介: 原生顶层轻浮层 API，支持 popover="auto" 点击外部与按 Esc 自动收起，无需 z-index 层级争抢或全局 click 监听。
- 适用: 下拉菜单、操作浮层、工具提示（tooltip）、信息卡片与非阻断式侧边面板
- 喂给 Agent 的指令: `请优先使用原生 Popover API 实现轻浮层：按需选用 popover="auto"（自动轻关闭）或 popover="manual"（手动关闭），用 popovertarget 或 commandfor 声明式关联触发按钮（不要在同一个按钮上混用两者），借助顶层渲染避免 z-index 堆叠；仅在目标浏览器确实低于 Baseline 支持范围时按特性检测按需加载 polyfill。`

### <details>（零依赖原生）
- URL: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
- 技术栈: HTML Native · Disclosure · Accordion
- 简介: 零 JS 原生折叠披露元素，自带键盘可达性与展开状态语义；给多个 <details> 设置相同 name 即可实现互斥手风琴。
- 适用: FAQ 折叠项、高级选项渐进展示、排障详情与互斥手风琴列表
- 喂给 Agent 的指令: `请优先使用原生 <details> 与 <summary> 实现折叠区：需要互斥手风琴时给同组元素设置相同的 name 属性，利用原生 [open] 状态与 ::details-content 做样式和展开过渡，并保留浏览器自带的键盘与无障碍语义，不要用 div + click 手搓折叠组件。`

### light-dark()（零依赖原生）
- URL: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark
- 技术栈: CSS Color · color-scheme
- 简介: 结合 color-scheme 自动在亮色与暗色值间切换的原生 CSS 颜色函数，同步适配原生滚动条、表单控件与默认画布背景。
- 适用: 亮暗双主题配色令牌、局部亮/暗色代码块、滚动条与表单控件色彩统一
- 喂给 Agent 的指令: `请优先使用原生亮暗色能力：在 <head> 添加 <meta name="color-scheme" content="light dark">，在 :root 声明 color-scheme: light dark（或随主题切换 light/dark），并用 light-dark(亮色值, 暗色值) 定义语义色令牌，让原生滚动条与控件同步适配；如需兼容旧浏览器，先定义基础自定义属性并在 prefers-color-scheme 下兜底。`

### content-visibility: auto（零依赖原生）
- URL: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility
- 技术栈: CSS Containment · Rendering Perf
- 简介: 跳过视口外重型区块的布局与绘制计算，显著缩短长列表、文档流与复杂看板的渲染耗时。
- 适用: 首屏以下的长卡片列表、历史记录流、评论区与重型折叠区块
- 喂给 Agent 的指令: `请仅对首屏以下的独立重型区块或长列表项应用 content-visibility: auto（切勿加在首屏可见元素上），并且必须配对 contain-intrinsic-size: auto none auto <预估高度> 防止滚动条跳动与布局偏移；上线前用纯键盘 Tab 顺序验证跨视口外元素的焦点可达性。`

### View Transitions（零依赖原生）
- URL: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
- 技术栈: Web API · SPA / MPA Transitions
- 简介: 浏览器原生视图过渡 API，用 document.startViewTransition() 自动捕获前后快照并补间共享元素的位置、尺寸与交叉淡入。
- 适用: 单页视图切换、列表项到详情页的共享元素平滑变形与状态筛选重排过渡
- 喂给 Agent 的指令: `请优先用 View Transitions API 做视图切换：先检测 document.startViewTransition 是否可用（不支持时直接执行 DOM 更新降级），确保每次快照中每个 view-transition-name 全局唯一并在 transition.finished 后清理临时名称；尊重 prefers-reduced-motion 禁用动画，并在过渡结束后将焦点程序化移至新视图标题。`

## AI 原生 UI 与 Agent 组件 (3)

### Tone UI (For AI)（第三方库）
- URL: https://tonenote.chendahuang.com/zh/ai
- 技术栈: React · Base UI · Tailwind v4 · AI Skills
- 简介: 基于 Base UI 与 Tailwind CSS v4 的 React 设计系统（OKLCH 90/9/1 配色、中文排版、触感弹簧与纯 CSS 磨砂玻璃），专门提供 For AI 文档分块、Skill 与路由协议，方便 Agent 读取轻量 API 卡片并做 UI 规范扫描修复。
- 适用: 需要精致中文排版与设计一致性的 React 应用，直接喂给 Agent 对齐设计语言
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请先阅读 https://tonenote.chendahuang.com/zh/ai 中的 For AI 接入协议与组件卡片规范，再按 Tone UI 的 OKLCH 色彩与间距体系构建当前界面。`

### AffectUI（第三方库）
- URL: https://github.com/flohoeller/affectui
- 技术栈: React · Single-File TSX · shadcn / MCP
- 简介: 专为 AI Agent 产品打造的开源 React 组件库，提供 Agent 树、工具调用卡片、执行轨迹、交接状态、人工审批闸门、任务队列与活动监控等单文件 .tsx 组件，支持 shadcn CLI 或 MCP 接入。
- 适用: 搭建 AI Agent 控制台、工具调用回放、人工审批流与工作流可视化界面
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/flohoeller/affectui 的单文件组件设计，为当前 Agent 界面实现工具调用状态、执行轨迹与人工审批确认组件。`

### Remotion Agent Skills（第三方库）
- URL: https://github.com/remotion-dev/skills
- 技术栈: Remotion · React · SKILL.md
- 简介: Remotion 官方开源的 Agent Skills 规则包，包含 /remotion-best-practices、/remotion-markup、/remotion-studio 与 /remotion-render，直接教会 AI 编程助手用 React 规范编写与渲染程序化视频。
- 适用: 让 Agent 零踩坑开发 Remotion 程序化视频项目、片头动画与数据可视化视频
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请先查阅或安装 https://github.com/remotion-dev/skills 中的 Remotion 最佳实践技能，再按其时间轴、动效与渲染规范编写本项目的 React 视频组件。`

## Web 交互动效与补间引擎 (5)

### Motion (Framer Motion)（第三方库）
- URL: https://github.com/motiondivision/motion
- 技术栈: JS / React / Vue · Spring · Scroll
- 简介: 现代 Web 与 React 主流声明式交互动效库，支持物理弹簧动画、共享元素与布局平滑过渡（Layout / FLIP）、手势拖拽以及硬件加速的滚动驱动动画。
- 适用: React / Web 应用中的界面转场、弹簧反馈、卡片重排与滚动联动动效
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/motiondivision/motion 的最新 API，用声明式弹簧动画与布局过渡为当前组件实现顺滑交互，并尊重 prefers-reduced-motion。`

### Anime.js（第三方库）
- URL: https://github.com/juliangarnier/anime
- 技术栈: JavaScript · Timeline · SVG / CSS
- 简介: 轻量且表现力极强的 JavaScript 时间轴动画引擎，一套 API 同时驱动 CSS 属性、SVG 路径形变、DOM 属性和 JS 数值对象，擅长交错入场（Stagger）与复杂编排动效。
- 适用: 不依赖框架的精细时间轴编排、SVG 描边/形变动画与列表交错入场
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请查阅 https://github.com/juliangarnier/anime 的时间轴与 stagger 写法，为当前页面编排一套轻量、节奏紧凑的入场与 SVG 动效。`

### Lottie Web（第三方库）
- URL: https://github.com/airbnb/lottie-web
- 技术栈: JavaScript · SVG / Canvas · AE JSON
- 简介: Airbnb 开源的矢量动画播放引擎，直接在 Web 端高保真渲染设计师从 After Effects 导出的 Bodymovin JSON 动效，支持播放控制、分段循环与交互触发。
- 适用: 复杂品牌插画微动效、空状态动画与图标反馈（由设计师导出 JSON 交付）
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/airbnb/lottie-web 的文档封装按需加载的 Lottie 播放组件，支持悬停/状态触发分段播放并在卸载时彻底销毁实例防内存泄漏。`

### Shifty（第三方库）
- URL: https://github.com/jeremyckahn/shifty
- 技术栈: JavaScript · Zero-Dep Tweening
- 简介: 极简零依赖的底层 JavaScript 补间（Tweening）引擎，专注高精度数值插值与缓动计算，完全不绑定 DOM 或特定渲染层，适合嵌入自定义动画循环。
- 适用: 需要极轻量纯数值插值的 Canvas、WebGL、音频参数或自研动效引擎
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/jeremyckahn/shifty 的纯数值补间 API，在不引入重型 UI 动效框架的前提下为当前渲染循环实现平滑缓动插值。`

### CreateJS TweenJS（第三方库）
- URL: https://github.com/CreateJS/TweenJS
- 技术栈: JavaScript · Chained Tween · Canvas
- 简介: 经典的链式补间与时间轴动画库（.to().wait().call() 语法），可对任意 JS 对象数值与 CSS 属性做顺序编排，与 EaselJS / Canvas 互动项目配合紧密。
- 适用: H5 互动营销页、Canvas 小游戏与多步骤顺序回调动画编排
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/CreateJS/TweenJS 的链式补间语法，把当前多阶段 Canvas 动画拆成清晰的顺序时间轴并在结束时清理监听。`

## 程序化视频与数学演示 (2)

### Manim Community（第三方库）
- URL: https://github.com/ManimCommunity/manim
- 技术栈: Python · Math & Tech Animation
- 简介: 社区维护的 Python 数学与技术讲解动画引擎（3Blue1Brown 同源），通过纯代码精确编排公式推导、几何变换、数据结构演进与高分辨率教学视频。
- 适用: 算法原理演示、数学公式推导、技术科普视频与可复现的代码动画
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/ManimCommunity/manim 的最新社区版 API，用 Python 编写一个可独立渲染的 Manim Scene 来可视化当前算法或架构流程。`

### Motion Canvas（第三方库）
- URL: https://github.com/motion-canvas/motion-canvas
- 技术栈: TypeScript · Generator Timeline · 2D
- 简介: 基于 TypeScript 生成器（yield*）语法的程序化 2D 动画引擎与可视化预览编辑器，把代码精确控制与时间轴实时调试结合起来。
- 适用: 软件架构原理讲解、UI 演进演示、技术发布视频与高精度 2D 动态信息图
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/motion-canvas/motion-canvas 的 TypeScript 生成器语法编写 2D 讲解动画场景，合理拆分组件与节拍标记方便时间轴微调。`

## 2D/3D 画布与图形导出 (4)

### Konva.js（第三方库）
- URL: https://github.com/konvajs/konva
- 技术栈: HTML5 2D Canvas · React / Vue
- 简介: 高性能 HTML5 2D Canvas 场景图框架，内置多图层管理、精准图形事件命中、节点拖拽缩放变换器（Transformer）与滤镜，支持桌面与移动端交互。
- 适用: 在线白板、可视化画布编辑器、图片标注工具、拓扑图与交互式设计器
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/konvajs/konva 构建 2D 交互画布，合理分层（静态背景层与动态交互层分离）并支持节点拖拽、框选缩放与画布导出。`

### Two.js（第三方库）
- URL: https://github.com/jonobr1/two.js
- 技术栈: JavaScript · SVG / Canvas / WebGL
- 简介: 渲染器无关的 2D 矢量绘图与动画 API，同一套场景树代码可无缝切换 SVG、Canvas 2D 与 WebGL 后端，专注简洁优雅的矢量几何与动态图形创作。
- 适用: 动态几何图形、生成艺术背景、可切换 SVG/Canvas 渲染后端的 2D 可视化
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/jonobr1/two.js 的矢量场景树 API 实现当前 2D 动态图形，保证渲染器可在 SVG 与 Canvas 之间无痛切换。`

### LUME（第三方库）
- URL: https://github.com/lume/lume
- 技术栈: HTML Web Components · Three.js · CSS3D
- 简介: 用标准 HTML 自定义元素声明式编写 GPU 加速 3D/2D 场景的开源工具集，底层融合 Three.js WebGL 与 CSS3D，可将普通 DOM 元素与 3D 模型混排且跨框架通用。
- 适用: 无需手写繁琐 Three.js 样板代码的声明式 3D 网页、DOM 与 3D 混排展示
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/lume/lume 的声明式自定义元素语法搭建 3D 场景，把常规 HTML 界面元素与 3D 空间光影自然融合，并做好低配设备降级。`

### gifenc（第三方库）
- URL: https://github.com/mattdesl/gifenc
- 技术栈: JavaScript · Pure JS GIF Encoder
- 简介: 极速纯 JavaScript GIF 编码器，零原生依赖、体积极小，可在浏览器或 Node.js 环境直接将 Canvas 像素帧实时量化调色板并编码导出为 GIF 文件。
- 适用: 前端画布录屏导出 GIF、动效预览生成与浏览器端离线动图制作工具
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/mattdesl/gifenc 的量化调色板与帧写入 API，为当前 Canvas 动画增加纯前端一键录屏并下载 GIF 的导出功能。`

## 高频交互与无头组件 (10)

### Sonner（第三方库）
- URL: https://github.com/emilkowalski/sonner
- 技术栈: React · Toast · Swipe & Promise
- 简介: 轻量优雅的 React 轻提示（Toast）组件，内置多层堆叠折叠、手势滑动关闭、Promise 加载/成功/失败状态流与无障碍 aria-live 播报。
- 适用: 表单提交反馈、异步任务状态提示与需要手势滑关的堆叠消息通知
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/emilkowalski/sonner 的最新 API 接入轻提示，用 toast.promise 覆盖加载/成功/失败三态并保证 aria-live 播报正常，不要从零手搓堆叠 Toast。`

### cmdk（第三方库）
- URL: https://github.com/pacocoursey/cmdk
- 技术栈: React · Headless Command Palette
- 简介: 无样式高可定制的 React 指令搜索面板（Command Palette / Ctrl+K），自带模糊过滤、键盘上下导航、分组嵌套子页面与完整 ARIA 语义。
- 适用: 全局 Ctrl+K 快捷指令面板、应用内模糊搜索跳转与键盘驱动菜单
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/pacocoursey/cmdk 实现指令面板，接通模糊搜索、方向键选择、Enter 跳转与 Esc 关闭并保持焦点管理完整。`

### input-otp（第三方库）
- URL: https://github.com/guilhermerodz/input-otp
- 技术栈: React · Accessible OTP Input
- 简介: 专注一次性验证码输入的无样式 React 组件，底层用单一隐藏原生输入框解决多格粘贴、退格跳转、选区覆盖与移动端短信自动填充（autocomplete="one-time-code"）顽疾。
- 适用: 登录二次验证、短信/邮箱 6 位验证码与 MFA 一次性口令输入框
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/guilhermerodz/input-otp 实现验证码输入，保留单一原生输入语义以支持整串粘贴、退格与 autocomplete="one-time-code" 自动填充，不要拼接多个独立 input 手搓。`

### NumberFlow（第三方库）
- URL: https://github.com/barvian/number-flow
- 技术栈: React / Vue / Svelte / Vanilla · Number Ticker
- 简介: 丝滑数字滚动过渡组件，原生集成 Intl.NumberFormat 货币/百分比格式化与等宽数字防抖动，跨框架并支持 Web Component。
- 适用: 仪表盘指标刷新、价格/汇率跳动、计数器与余额变化过渡动画
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/barvian/number-flow 的跨框架文档实现数字滚动过渡，使用 Intl.NumberFormat 格式化并尊重 prefers-reduced-motion，不要手写 setInterval 递增。`

### Embla Carousel（第三方库）
- URL: https://github.com/davidjerleke/embla-carousel
- 技术栈: JS / React / Vue / Svelte · Physics Carousel
- 简介: 极轻量、零依赖核心的物理手感轮播引擎，支持精准惯性拖拽、无限循环、缩略图联动与插件扩展；简单横向滑动请优先用原生 CSS Scroll Snap。
- 适用: 需要惯性拖拽、循环滚动、缩略图联动或自动播放插件的轮播画廊
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/davidjerleke/embla-carousel 实现轮播（若仅需简单横向吸附滑动则优先用 CSS Scroll Snap），接通键盘切换与响应式断点。`

### dnd-kit（第三方库）
- URL: https://github.com/clauderic/dnd-kit
- 技术栈: React / DOM · Accessible Drag & Drop
- 简介: 现代化模块化拖拽与排序工具包，支持指针/触控/键盘多种传感器、自定义碰撞检测与屏幕阅读器播报，规避原生 HTML5 Drag and Drop 的移动端与无障碍缺陷（接入前核对 @dnd-kit/core 与新版 @dnd-kit/dom 包版本）。
- 适用: 看板列拖拽、列表重排序、表单字段编排与跨容器移动交互
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/clauderic/dnd-kit 当前安装版本（区分 @dnd-kit/core 与新版 @dnd-kit/dom）实现拖拽排序，同时配置指针、触控与键盘传感器及无障碍播报。`

### React DayPicker（第三方库）
- URL: https://github.com/gpbl/react-day-picker
- 技术栈: React · Date & Range Calendar
- 简介: 高可定制 React 日历与日期区间选择组件，支持单选/多选/区间、禁用日期、本地化与键盘导航；简单单日输入优先用原生 <input type="date">，且接入时务必核对 v8 与 v9 重大 API 差异。
- 适用: 日期区间筛选、禁用特定节假日、自定义样式与多语言日历组件
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/gpbl/react-day-picker 当前安装版本的文档（特别核对 v8 与 v9 的破坏性 API 差异）实现日期/区间选择；若只需简单单日选择则优先用原生 <input type="date">。`

### react-dropzone（第三方库）
- URL: https://github.com/react-dropzone/react-dropzone
- 技术栈: React · File Drag-and-Drop Upload
- 简介: 基于 React Hook 的文件拖拽上传组件，统一处理拖拽高亮、点击选文件、MIME 类型/数量/体积校验与拒收错误明细；简单单文件选择优先用原生 <input type="file">。
- 适用: 多文件拖拽上传区、带格式与体积校验的附件导入器
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/react-dropzone/react-dropzone 实现拖拽上传，明确配置 accept、maxSize 与 maxFiles 并向用户展示拒收原因；若只需单文件选择则用原生 <input type="file">。`

### TanStack Table（第三方库）
- URL: https://github.com/TanStack/table
- 技术栈: JS / React / Vue / Solid / Svelte · Headless Table
- 简介: 跨框架无头（Headless）数据表格引擎，专注排序、多列筛选、分组聚合、分页、列固定与行选择状态管理，不绑定任何 UI 样式且易接虚拟滚动；静态小表优先用原生语义化 <table>。
- 适用: 后台复杂数据表、多条件筛选排序、列显隐与海量行虚拟化底座
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/TanStack/table 的无头表格 API 管理排序、筛选、分页与列状态，渲染层保持语义化 <table> 标签；静态小表直接用原生 HTML <table>。`

### Floating UI（第三方库）
- URL: https://github.com/floating-ui/floating-ui
- 技术栈: JS / React / Vue · Floating Positioning Engine
- 简介: 浮层定位与交互底层引擎，精准计算视口边界防裁切翻转（flip）、偏移（shift）、箭头定位与虚拟锚点；常规轻浮层优先用原生 Popover + CSS 锚点定位，确需复杂碰撞控制或旧浏览器兼容时再引入。
- 适用: 复杂视口防裁切下拉菜单、气泡提示（Tooltip）、右键菜单与虚拟锚点浮层
- 喂给 Agent 的指令: `仅当原生 HTML/CSS/Web API 无法实现时再引入此库，并先核对当前已安装版本的官方文档，勿凭旧记忆混用 API。请参考 https://github.com/floating-ui/floating-ui 实现浮层防裁切定位（flip/shift/offset 与箭头位置），常规轻浮层请先评估原生 Popover + CSS Anchor Positioning 是否已够用。`

## AI 游戏与 3D 资产工具 (7)

### agent-sprite-forge（开源 Agent 工具）
- URL: https://github.com/0x0funky/agent-sprite-forge
- 技术栈: Python · Agent Skills · 2D Game Art (MIT)
- 简介: 面向 Coding Agent 的 2D 游戏美术与浏览器小游戏技能包，涵盖角色、动作序列、地图与可玩网页游戏生成，官方 README 明确支持 Claude Code、Codex、Grok 与 Antigravity，无需额外 API Key。
- 适用: 用 AI 订阅直接生成 2D 像素/精灵角色、动作帧、地图与可运行浏览器原型
- 喂给 Agent 的指令: `接入前先阅读仓库 README / SKILL.md / AGENTS.md 与示例资产许可边界，确认本地运行依赖后再调用。请先查看 https://github.com/0x0funky/agent-sprite-forge 的技能说明与 Python 环境要求，结合当前项目的《视觉风格锁定单》（可先跑 tpl-21）生成统一画风的 2D 角色、动作或地图资产。`

### Humanoit（开源 Agent 工具）
- URL: https://github.com/azakhary/humanoit
- 技术栈: Three.js · Browser 3D Character · GLB/OBJ (MIT)
- 简介: 浏览器端开源 3D 角色编辑器（基于 Three.js，需 Node.js 22.12+），支持捏脸塑形、发丝造型、服装设计与动画编辑并导出 GLB/OBJ，仓库自带 AGENTS.md 协作说明。
- 适用: 为 Web/独立游戏快速捏制并导出可驱动 3D 角色模型（GLB/OBJ）
- 喂给 Agent 的指令: `接入前先阅读仓库 README / SKILL.md / AGENTS.md 与示例资产许可边界，确认本地运行依赖后再调用。请参考 https://github.com/azakhary/humanoit 的 AGENTS.md 与导出规范（本地运行需 Node.js 22.12+），协助定制或接入 GLB/OBJ 3D 角色资产并核对浏览器兼容性。`

### Bob（开源 Agent 工具）
- URL: https://github.com/Bndrwe/bob
- 技术栈: Single Binary · 3D Engine · MCP / AI Agents (MIT)
- 简介: 专为 AI Agent 打造的 3D 建模、灯光与渲染引擎，约 1.2 MB 零依赖单文件，支持 MCP 接入与“编写脚本 -> 读取检查反馈 -> 自动修正”闭环，产物可导入 Blender 继续精修。
- 适用: 让 Agent 自主编写脚本生成 3D 道具、打光布景并渲染预览图/视频
- 喂给 Agent 的指令: `接入前先阅读仓库 README / SKILL.md / AGENTS.md 与示例资产许可边界，确认本地运行依赖后再调用。请查阅 https://github.com/Bndrwe/bob 的安装与脚本/MCP 说明，用 Bob 脚本构建目标 3D 道具或灯光场景，并根据检查回显迭代修正几何与光照问题后再导出。`

### MapSynth (原 Matsynth)（开源 Agent 工具）
- URL: https://github.com/xirtus/Matsynth
- 技术栈: Rust · Procedural PBR Textures (MPL-2.0)
- 简介: 用数学模拟地表形成过程（树皮开裂、落叶腐殖、岩石风化）的开源程序化 PBR 纹理引擎，输出 albedo、OpenGL normal、roughness 与 height 贴图。作者已更名为 MapSynth 以区分 HuggingFace 的 MatSynth 数据集。
- 适用: 无需大体积扫描照片，以参数化方式合成无缝 PBR 材质贴图
- 喂给 Agent 的指令: `接入前先阅读仓库 README / SKILL.md / AGENTS.md 与示例资产许可边界，确认本地运行依赖后再调用。请先查阅 https://github.com/xirtus/Matsynth（现名 MapSynth，注意区分同名数据集）的 Rust 构建方式与预设清单，按目标材质参数生成 albedo/normal/roughness/height 贴图并验证平铺效果。`

### Conceptual Smooth Rigging（开源 Agent 工具）
- URL: https://github.com/gokayfem/conceptual-smooth-rigging
- 技术栈: Python · Blender · Agent Skill / Gemini Ext (MIT*)
- 简介: 面向 AI Agent 的 Blender 骨骼绑定、动作制作与形变自检工作流（提供 .claude-plugin、gemini-extension.json 与 AGENTS.md）。注意官方 README 声明 Warrior.blend、Weir.blend 与演示媒体不含在 MIT 许可内。
- 适用: 让 Agent 在 Blender 中新建绑定、把参考动作转为可编辑动画或修复穿模/塌陷形变
- 喂给 Agent 的指令: `接入前先阅读仓库 README / SKILL.md / AGENTS.md 与示例资产许可边界，确认本地运行依赖后再调用。请先阅读 https://github.com/gokayfem/conceptual-smooth-rigging 的 AGENTS.md 与资产许可警示（示范 .blend 与媒体文件不受 MIT 覆盖），再按其形变自检流程处理当前 Blender 绑定或动画。`

### dotta-experiments（开源 Agent 工具）
- URL: https://github.com/aimrdy/dotta-experiments
- 技术栈: Three.js · WebGPU · Hi-Bit 3D Pixel Skill (MIT)
- 简介: 专注于 Hi-Bit 风格（把真实 3D 模型渲染成锐利像素画）的 Claude Code 技能包，基于 WebGPU 与 Three.js，引导 Agent 多角度观察并自修模型，内含武士刀、可拆解 80 零件手枪与 F-35 示例。
- 适用: 制作带 3D 透视旋转感的 Hi-Bit 像素风武器、载具或硬表面道具
- 喂给 Agent 的指令: `接入前先阅读仓库 README / SKILL.md / AGENTS.md 与示例资产许可边界，确认本地运行依赖后再调用。请先查阅 https://github.com/aimrdy/dotta-experiments 中的 skill 流程与 Three.js/WebGPU 配置，按其多视角自检方法把目标道具构建为 Hi-Bit 像素风 3D 模型。`

### flyaroundbkk（开源 Agent 工具）
- URL: https://github.com/pk-code-pk/flyaroundbkk
- 技术栈: JavaScript · Three.js · City Pipeline Skill (MIT)
- 简介: 纯 JS + Three.js 的浏览器 3D 真实城市飞行沙盒（需 Node.js 20.11+），核心价值是附带 .claude/skills/fly-around-city/SKILL.md，可用几条命令把其他真实城市的公开建筑/道路数据生成可交互 3D 场景。
- 适用: 快速构建真实城市 3D 飞行/漫游原型或参考其城市数据管线 Skill
- 喂给 Agent 的指令: `接入前先阅读仓库 README / SKILL.md / AGENTS.md 与示例资产许可边界，确认本地运行依赖后再调用。请先查阅 https://github.com/pk-code-pk/flyaroundbkk 中的 .claude/skills/fly-around-city/SKILL.md 与 DATA.md（需 Node.js 20.11+），确认目标城市公开数据来源与许可后再启动场景生成。`
