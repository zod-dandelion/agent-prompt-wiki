# 前端 UI 与动效参考库（14 个）

## AI 原生 UI 与 Agent 组件 (3)

### Tone UI (For AI)
- URL: https://tonenote.chendahuang.com/zh/ai
- 技术栈: React · Base UI · Tailwind v4 · AI Skills
- 简介: 基于 Base UI 与 Tailwind CSS v4 的 React 设计系统（OKLCH 90/9/1 配色、中文排版、触感弹簧与纯 CSS 磨砂玻璃），专门提供 For AI 文档分块、Skill 与路由协议，方便 Agent 读取轻量 API 卡片并做 UI 规范扫描修复。
- 适用: 需要精致中文排版与设计一致性的 React 应用，直接喂给 Agent 对齐设计语言
- 喂给 Agent 的指令: `请先阅读 https://tonenote.chendahuang.com/zh/ai 中的 For AI 接入协议与组件卡片规范，再按 Tone UI 的 OKLCH 色彩与间距体系构建当前界面。`

### AffectUI
- URL: https://github.com/flohoeller/affectui
- 技术栈: React · Single-File TSX · shadcn / MCP
- 简介: 专为 AI Agent 产品打造的开源 React 组件库，提供 Agent 树、工具调用卡片、执行轨迹、交接状态、人工审批闸门、任务队列与活动监控等单文件 .tsx 组件，支持 shadcn CLI 或 MCP 接入。
- 适用: 搭建 AI Agent 控制台、工具调用回放、人工审批流与工作流可视化界面
- 喂给 Agent 的指令: `请参考 https://github.com/flohoeller/affectui 的单文件组件设计，为当前 Agent 界面实现工具调用状态、执行轨迹与人工审批确认组件。`

### Remotion Agent Skills
- URL: https://github.com/remotion-dev/skills
- 技术栈: Remotion · React · SKILL.md
- 简介: Remotion 官方开源的 Agent Skills 规则包，包含 /remotion-best-practices、/remotion-markup、/remotion-studio 与 /remotion-render，直接教会 AI 编程助手用 React 规范编写与渲染程序化视频。
- 适用: 让 Agent 零踩坑开发 Remotion 程序化视频项目、片头动画与数据可视化视频
- 喂给 Agent 的指令: `请先查阅或安装 https://github.com/remotion-dev/skills 中的 Remotion 最佳实践技能，再按其时间轴、动效与渲染规范编写本项目的 React 视频组件。`

## Web 交互动效与补间引擎 (5)

### Motion (Framer Motion)
- URL: https://github.com/motiondivision/motion
- 技术栈: JS / React / Vue · Spring · Scroll
- 简介: 现代 Web 与 React 主流声明式交互动效库，支持物理弹簧动画、共享元素与布局平滑过渡（Layout / FLIP）、手势拖拽以及硬件加速的滚动驱动动画。
- 适用: React / Web 应用中的界面转场、弹簧反馈、卡片重排与滚动联动动效
- 喂给 Agent 的指令: `请参考 https://github.com/motiondivision/motion 的最新 API，用声明式弹簧动画与布局过渡为当前组件实现顺滑交互，并尊重 prefers-reduced-motion。`

### Anime.js
- URL: https://github.com/juliangarnier/anime
- 技术栈: JavaScript · Timeline · SVG / CSS
- 简介: 轻量且表现力极强的 JavaScript 时间轴动画引擎，一套 API 同时驱动 CSS 属性、SVG 路径形变、DOM 属性和 JS 数值对象，擅长交错入场（Stagger）与复杂编排动效。
- 适用: 不依赖框架的精细时间轴编排、SVG 描边/形变动画与列表交错入场
- 喂给 Agent 的指令: `请查阅 https://github.com/juliangarnier/anime 的时间轴与 stagger 写法，为当前页面编排一套轻量、节奏紧凑的入场与 SVG 动效。`

### Lottie Web
- URL: https://github.com/airbnb/lottie-web
- 技术栈: JavaScript · SVG / Canvas · AE JSON
- 简介: Airbnb 开源的矢量动画播放引擎，直接在 Web 端高保真渲染设计师从 After Effects 导出的 Bodymovin JSON 动效，支持播放控制、分段循环与交互触发。
- 适用: 复杂品牌插画微动效、空状态动画与图标反馈（由设计师导出 JSON 交付）
- 喂给 Agent 的指令: `请参考 https://github.com/airbnb/lottie-web 的文档封装按需加载的 Lottie 播放组件，支持悬停/状态触发分段播放并在卸载时彻底销毁实例防内存泄漏。`

### Shifty
- URL: https://github.com/jeremyckahn/shifty
- 技术栈: JavaScript · Zero-Dep Tweening
- 简介: 极简零依赖的底层 JavaScript 补间（Tweening）引擎，专注高精度数值插值与缓动计算，完全不绑定 DOM 或特定渲染层，适合嵌入自定义动画循环。
- 适用: 需要极轻量纯数值插值的 Canvas、WebGL、音频参数或自研动效引擎
- 喂给 Agent 的指令: `请参考 https://github.com/jeremyckahn/shifty 的纯数值补间 API，在不引入重型 UI 动效框架的前提下为当前渲染循环实现平滑缓动插值。`

### CreateJS TweenJS
- URL: https://github.com/CreateJS/TweenJS
- 技术栈: JavaScript · Chained Tween · Canvas
- 简介: 经典的链式补间与时间轴动画库（.to().wait().call() 语法），可对任意 JS 对象数值与 CSS 属性做顺序编排，与 EaselJS / Canvas 互动项目配合紧密。
- 适用: H5 互动营销页、Canvas 小游戏与多步骤顺序回调动画编排
- 喂给 Agent 的指令: `请参考 https://github.com/CreateJS/TweenJS 的链式补间语法，把当前多阶段 Canvas 动画拆成清晰的顺序时间轴并在结束时清理监听。`

## 程序化视频与数学演示 (2)

### Manim Community
- URL: https://github.com/ManimCommunity/manim
- 技术栈: Python · Math & Tech Animation
- 简介: 社区维护的 Python 数学与技术讲解动画引擎（3Blue1Brown 同源），通过纯代码精确编排公式推导、几何变换、数据结构演进与高分辨率教学视频。
- 适用: 算法原理演示、数学公式推导、技术科普视频与可复现的代码动画
- 喂给 Agent 的指令: `请参考 https://github.com/ManimCommunity/manim 的最新社区版 API，用 Python 编写一个可独立渲染的 Manim Scene 来可视化当前算法或架构流程。`

### Motion Canvas
- URL: https://github.com/motion-canvas/motion-canvas
- 技术栈: TypeScript · Generator Timeline · 2D
- 简介: 基于 TypeScript 生成器（yield*）语法的程序化 2D 动画引擎与可视化预览编辑器，把代码精确控制与时间轴实时调试结合起来。
- 适用: 软件架构原理讲解、UI 演进演示、技术发布视频与高精度 2D 动态信息图
- 喂给 Agent 的指令: `请参考 https://github.com/motion-canvas/motion-canvas 的 TypeScript 生成器语法编写 2D 讲解动画场景，合理拆分组件与节拍标记方便时间轴微调。`

## 2D/3D 画布与图形导出 (4)

### Konva.js
- URL: https://github.com/konvajs/konva
- 技术栈: HTML5 2D Canvas · React / Vue
- 简介: 高性能 HTML5 2D Canvas 场景图框架，内置多图层管理、精准图形事件命中、节点拖拽缩放变换器（Transformer）与滤镜，支持桌面与移动端交互。
- 适用: 在线白板、可视化画布编辑器、图片标注工具、拓扑图与交互式设计器
- 喂给 Agent 的指令: `请参考 https://github.com/konvajs/konva 构建 2D 交互画布，合理分层（静态背景层与动态交互层分离）并支持节点拖拽、框选缩放与画布导出。`

### Two.js
- URL: https://github.com/jonobr1/two.js
- 技术栈: JavaScript · SVG / Canvas / WebGL
- 简介: 渲染器无关的 2D 矢量绘图与动画 API，同一套场景树代码可无缝切换 SVG、Canvas 2D 与 WebGL 后端，专注简洁优雅的矢量几何与动态图形创作。
- 适用: 动态几何图形、生成艺术背景、可切换 SVG/Canvas 渲染后端的 2D 可视化
- 喂给 Agent 的指令: `请参考 https://github.com/jonobr1/two.js 的矢量场景树 API 实现当前 2D 动态图形，保证渲染器可在 SVG 与 Canvas 之间无痛切换。`

### LUME
- URL: https://github.com/lume/lume
- 技术栈: HTML Web Components · Three.js · CSS3D
- 简介: 用标准 HTML 自定义元素声明式编写 GPU 加速 3D/2D 场景的开源工具集，底层融合 Three.js WebGL 与 CSS3D，可将普通 DOM 元素与 3D 模型混排且跨框架通用。
- 适用: 无需手写繁琐 Three.js 样板代码的声明式 3D 网页、DOM 与 3D 混排展示
- 喂给 Agent 的指令: `请参考 https://github.com/lume/lume 的声明式自定义元素语法搭建 3D 场景，把常规 HTML 界面元素与 3D 空间光影自然融合，并做好低配设备降级。`

### gifenc
- URL: https://github.com/mattdesl/gifenc
- 技术栈: JavaScript · Pure JS GIF Encoder
- 简介: 极速纯 JavaScript GIF 编码器，零原生依赖、体积极小，可在浏览器或 Node.js 环境直接将 Canvas 像素帧实时量化调色板并编码导出为 GIF 文件。
- 适用: 前端画布录屏导出 GIF、动效预览生成与浏览器端离线动图制作工具
- 喂给 Agent 的指令: `请参考 https://github.com/mattdesl/gifenc 的量化调色板与帧写入 API，为当前 Canvas 动画增加纯前端一键录屏并下载 GIF 的导出功能。`
