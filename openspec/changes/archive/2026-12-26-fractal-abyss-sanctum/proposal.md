# Proposal: Fractal Abyss Sanctum (深渊分形井 — 混沌与秩序的个人网站)

## Why
构建一个以**“无人永恒真理 · 数学之美 · 理性与冰冷”**为核心气质的 3D 个人网站，聚焦于 **曼德博集（Mandelbrot Set）与逻辑斯特映射（Logistic Map）之间的拓扑同构与三维转换**。

不同于传统静态作品集或人物/桌面主题，本方案采用 **「深渊分形井（The Fractal Abyss）」** 作为唯一空间隐喻：
- 世界归于虚空后，没有人、没有生物，只剩绝对秩序与流动混沌交织的数学观测井；
- 坚硬、风化的同心肋纹石环代表“永恒与理性”，向井底无限递归自相似收缩；
- 井心的发光分形与三维粒子流代表“流动的混沌”，通过镜头运镜与维度折叠，在三维空间中实时演示 $z_{n+1}=z_n^2+c$ 与 $x_{n+1}=r x_n(1-x_n)$ 的同构转换；
- 悬浮于井口对数螺旋上的极薄黑曜石“知识晶片（Knowledge Shards）”承载个人跨学科数学/算法展品（优先实现 `Euler`、`Logistic & Mandelbrot`、`BSM`、`APT`、`Transformer`）。

## What Changes
- **Next.js (App Router) + TypeScript + Tailwind CSS** 应用骨架，配置冷峻字体（`Cormorant Garamond` + `JetBrains Mono`）与悬浮 HUD 界面层。
- **原生 Three.js + `postprocessing` 3D 渲染引擎**（单例 `<AbyssCanvas />`），包含：
  - 递归肋纹深渊井壁（Procedural Geometry，带 Feigenbaum 比例缩进与风化肌理）；
  - 曼德博复平面 ↔ 逻辑斯特分岔树 **3D 维度折叠粒子流形（`tMorph` 实时形变）**；
  - 对数螺旋悬浮知识晶片阵列（支持独立 `hover` 拾取、弹簧微倾与描边高亮）；
  - 垂直顶光光柱（Volumetric God Ray）与深渊雾效；
  - 5 机位平滑运镜导演（`CAM_01 VOID` / `CAM_02 MANDELBROT` / `CAM_03 BIFURCATION` / `CAM_04 ARCHIVE` / `CAM_05 SINGULARITY`）。
- **风格化后处理与微交互**（遵循 `.agents/skills/` 规范）：
  - `fx-marker-outline-fisheye`：克制鱼眼畸变、微弱色散、选中晶片时的抖动描边；
  - `motion-spatial-parallax`：四层阻尼视差与固定步长欠阻尼弹簧；
  - `ui-text-scramble`：导航、机位编号与展品标题的电子信号解码动效；
  - `/?debug` 实时视觉导演调参面板（`lil-gui`，支持一键导出 JSON 覆盖 `config.ts`）。
- **多协作分工**：明确划分核心 3D/Shader 架构（Antigravity 主导）与 HUD/展品数据/详情浮层（DeepSeek 协作）。

## Capabilities

### New Capabilities
- `fractal-abyss`: 包含深渊分形井 3D 空间、曼德博↔逻辑斯特三维形变流形、5 机位运镜系统、知识晶片展品交互、悬浮 HUD 与 `/?debug` 调参面板的完整能力规范。

### Modified Capabilities
- 无（全新项目初始化）。

## Impact
- **新增依赖**：`three`、`@types/three`、`postprocessing`、`lil-gui`（已安装）。
- **目录影响**：`app/`、`components/`、`lib/three/`、`lib/exhibits/`、`config/`。
- **非人类约束**：全站视觉、文案与 3D 资产严禁出现任何人物、动物、手部或日常器物意象，严格保持后人类（Post-human）宇宙观测站美学。
