# Proposal

## Why

用户反馈相机视角切换过程掉帧严重，且聚焦石碑的刻纹在放大观察时偏糊。需要在不改变现有视觉内容（背景石环涡旋、卷曲光丝、分形星球、Mandelbrot↔Logistic 流形）的前提下，优化相机过渡与持续渲染的帧时间，并提升聚焦石碑的画质。

（注：Navier–Stokes 爆破解轨迹的视觉改造已按要求暂时撤回，恢复原来的线条粒子特效；相关规划未纳入本次变更。）

## What Changes

- **相机过渡与持续渲染性能**：
  - 相机导演暴露 `isTransitioning` 状态；机位/展品切换过程中临时降低内部渲染比例（约 0.75×），停稳 160ms 后恢复；
  - 桌面默认 DPR 上限从 2 降到 1.5（低功耗保持 1.25）；
  - 加入持续低帧的自适应降档（1.5 → 1.25 → 1.0），帧率恢复后缓慢回升；
  - 相机过渡期间暂停石碑纹理重绘/上传，停稳后优先刷新当前聚焦石碑；
  - Bloom mip 层数 8 → 5；分形星球几何分段 96×64 → 72×48。
- **石碑画质提升**：
  - 聚焦展品的石碑使用高分辨率刻纹档（桌面 384×576），懒创建并缓存；非聚焦保持 192×288，低功耗 112×168 / 168×252；
  - 静态底纹按档位缓存；全局保持每帧最多一次纹理上传；
  - 提升石碑倒角细分（`bevelSegments` 1 → 2）并加入轻微 Fresnel 边缘光，使轮廓与黑曜石质感更清晰。
- **范围外**：不引入 NS 爆破解轨迹；不改相机参数、`LOCK CAM`、展品文案、KaTeX 碑文布局或场景构成。

## Capabilities

### New Capabilities

- `render-performance`: 视角切换与持续渲染的帧时间优化、动态清晰度调节与纹理更新调度。

### Modified Capabilities

- `stele-oracle`: 新增聚焦石碑高保真刻纹与轮廓质量需求。

## Impact

- 修改 `components/canvas/AbyssCanvas.tsx`、`lib/three/cameraDirector.ts`、`lib/three/knowledgeShards.ts`、`lib/three/postEffects.ts`、`lib/three/fractalBackdrop.ts`。
- 不新增外部依赖；`lib/three/atmosphere.ts`、`lib/three/abyssWell.ts` 保持上一版行为不变；整体保持静态导出兼容。
