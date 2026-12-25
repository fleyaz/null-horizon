# Tasks: Fractal Abyss Sanctum

> 协作标签说明：
> - `[CORE]`：由 Antigravity 主导（Three.js 3D 架构、GLSL Shader、物理手感、后处理、`/?debug` 调参面板）
> - `[DEEPSEEK]`：可拆派给命令行 `claude`（DeepSeek）完成（Next.js 布局、Tailwind HUD 组件、展品数据、静态文案与样式微调）

## 1. Shared Contracts & Project Baseline
- [ ] 1.1 `[DEEPSEEK]` 配置 `next.config.ts`（支持 `output: 'export'` 静态导出与图片未优化选项）及 `app/layout.tsx`（引入 `Cormorant Garamond` 与 `JetBrains Mono` 字体，设置 `#030508` 深渊底色与元数据）。
- [ ] 1.2 `[CORE]` 创建 `lib/config/sceneConfig.ts`，定义所有视觉、相机机位、粒子、描边/鱼眼、物理弹簧默认参数（唯一真源）。
- [ ] 1.3 `[CORE]` 创建 `lib/state/abyssStore.ts`，实现轻量响应式状态契约（`cameraPreset`、`morphOverride`、`activeExhibitId`、`hoveredExhibitId`、`isReady`），作为 3D 引擎与 HUD 的唯一通信桥梁。
- [ ] 1.4 `[DEEPSEEK]` 创建 `lib/data/exhibits.ts`，整理首批 5 个核心展品的结构化数据（`euler`、`logistic-mandelbrot`、`bsm`、`apt`、`transformer`），包含编号、中英文标题、核心数学公式、简短哲学/理性导语与参数标签（严禁出现人物意象）。

## 2. Core 3D Scene & Mandelbrot-Logistic Morph (`[CORE]`)
- [ ] 2.1 `[CORE]` 实现 `lib/three/abyssWell.ts`：程序化构建 7 层递归肋纹深渊井壁（含程序化法线/风化条纹纹理），按自相似比例向深处收缩并缓慢反相旋转。
- [ ] 2.2 `[CORE]` 实现 `lib/three/morphManifold.ts`：编写 Mandelbrot ↔ Logistic 3D 转换粒子系统与自定义 GLSL Shader，支持 `uMorph` 在 `0.0`（$XZ$ 曼德博平面）与 `1.0`（$XY$ 三维分岔树）间平滑折叠，并绘制实轴对齐光丝。
- [ ] 2.3 `[CORE]` 实现 `lib/three/knowledgeShards.ts`：沿对数螺旋生成 5 块可独立命名与射线拾取的黑曜石知识晶片（`shard_01` ~ `shard_05`），接入固定步长欠阻尼弹簧悬停反馈。
- [ ] 2.4 `[CORE]` 实现 `lib/three/atmosphere.ts`：垂直顶光光柱（Volumetric God Ray Shader）、深渊指数雾与上升消散的混沌星尘粒子。

## 3. Camera Rig, Post-Processing & Debug Panel (`[CORE]`)
- [ ] 3.1 `[CORE]` 实现 `lib/three/cameraDirector.ts`：5 机位平滑阻尼运镜（`VOID` / `MANDELBROT` / `BIFURCATION` / `ARCHIVE` / `SINGULARITY`）与四层空间鼠标视差（参考 `motion-spatial-parallax`）。
- [ ] 3.2 `[CORE]` 实现 `lib/three/postEffects.ts`：集成 `postprocessing` 克制桶形鱼眼、微弱色散及选中晶片时的抖动描边（参考 `fx-marker-outline-fisheye`），含移动端降级逻辑。
- [ ] 3.3 `[CORE]` 实现 `lib/three/debugPanel.ts`：挂载 `/?debug` 模式 `lil-gui` 面板，绑定 `sceneConfig` 并提供 `Copy Config JSON` 按钮。
- [ ] 3.4 `[CORE]` 实现 `components/canvas/AbyssCanvas.tsx`：客户端单例画布组件，挂载渲染循环、射线拾取、3.5s 加载超时兜底与 `prefers-reduced-motion` 适配。

## 4. HUD Overlay & Exhibit UI (`[DEEPSEEK]`)
- [ ] 4.1 `[DEEPSEEK]` 实现 `lib/fx/textScramble.ts`（参考 `.agents/skills/ui-text-scramble`）：零依赖电子信号乱码解码 Hook/工具，支持 `prefers-reduced-motion`。
- [ ] 4.2 `[DEEPSEEK]` 实现 `components/hud/TopNav.tsx`：极简顶栏（左上角站名与坐标遥测、右上角 `SANCTUM / ARCHIVE / AXIOM` 胶囊切换，带 Scramble 动效）。
- [ ] 4.3 `[DEEPSEEK]` 实现 `components/hud/CameraBar.tsx`：左下角 5 机位切换器（`CAM_01 ~ CAM_05`）与“维度折叠 `Mandelbrot ↔ Logistic`”手动微调滑块。
- [ ] 4.4 `[DEEPSEEK]` 实现 `components/hud/ExhibitDrawer.tsx` 与 `components/hud/AxiomModal.tsx`：展品侧边/浮层详情卡（展示数学公式、参数说明、上一个/下一个晶片切换）及 `AXIOM` 无人真理宣言浮层。
- [ ] 4.5 `[DEEPSEEK]` 实现 `components/hud/LoadingVeil.tsx` 与组装 `app/page.tsx`：深渊加载幕布（数字进度 + 3.5s 自动揭幕），并将 `<AbyssCanvas />` 与所有 HUD 组件组合成完整页面。

## 5. Verification & Art-Direction Tuning
- [ ] 5.1 `[CORE]` 运行 `npm run build` 验证 Next.js 静态构建与 TypeScript 类型零报错。
- [ ] 5.2 `[CORE]` 启动本地预览并检查 5 个机位运镜、Mandelbrot ↔ Logistic 3D 转换与 `/?debug` 调参导出，交付用户进行第一轮视觉拍板。
