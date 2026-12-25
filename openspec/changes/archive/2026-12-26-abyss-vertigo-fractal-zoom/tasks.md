# Tasks: Abyss Vertigo & Self-Similar Fractal Zoom

- [ ] 1.1 在 `lib/config/sceneConfig.ts` 中新增 `vertigo` 配置段（`zoomSpeed`, `periodScale`, `spiralTwist`, `filamentCount`）并在 `lib/three/debugPanel.ts` 中挂载对应 `Abyss Vertigo` 调参文件夹。
- [ ] 1.2 新建 `lib/three/fractalBackdrop.ts`：实现双八度对数循环 GLSL 曼德博深潜平面（纯黑空洞 + 冰青/银白螺旋边界 + 螺旋扭转），支持 `update(zoomPhase, config)` 与 `dispose()`。
- [ ] 1.3 升级 `lib/three/abyssWell.ts`：将 7～9 层肋纹石环改造为对数尺度无限循环隧道，支持平滑淡入淡出与随深度加速的反相旋转。
- [ ] 1.4 升级 `lib/three/atmosphere.ts`：移除普通 `PointsMaterial` 圆点，替换为 Curl/Helix 混沌光丝轨迹（`LineSegments`），保留顶光光柱与三点灯光。
- [ ] 1.5 更新 `components/canvas/AbyssCanvas.tsx`：接入 `fractalBackdrop`，并监听 `wheel` 事件将双向滚动统一转化为单向微观深入速度脉冲，驱动 `well` 与 `fractalBackdrop`。
- [ ] 1.6 运行 `npx tsc --noEmit` 与 `npm run build` 验证零报错。
