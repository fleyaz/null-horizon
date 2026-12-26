# Proposal

## Why

用户反馈画面分辨率不足（背景分形纹理与中间光点偏模糊），并且此前改动后出现画质变差与轻微掉帧。根因：
1. 之前 4× MSAA 的离屏渲染目标负担较重；
2. 桌面 DPR 上限为 `min(devicePixelRatio, 2)`，在 `devicePixelRatio = 1` 的屏幕上完全没有超采样，分形与加性光点显得偏软；
3. 自适应降档没有启动宽限期，且升档要求帧时间 < 14ms（60Hz 垂直同步下永远无法满足），一次启动编译抖动就可能让分辨率永久降档变糊。

按要求已撤销 hover 刻纹响应改动（恢复 `sceneConfig`、`debugPanel`、`knowledgeShards` 到上一提交并删除 `stele-hover-response` 变更目录）。

## What Changes

- **抗锯齿与超采样平衡**：`EffectComposer` 多重采样 4× → 2×；桌面端基准像素比改为 `min(devicePixelRatio × 1.25, 2)`，即 DPR=1 时也进行 1.25× 超采样（内部分辨率提高约 56%），DPR≥1.6 时保持原生 2× 以内的高分辨率
- **桌面分辨率固定保持**：桌面端在静止时始终保持 `min(devicePixelRatio×1.25, 2)` 超采样，不再自动降档（避免降档造成画面发糊）；仅相机运动期间临时使用 0.8× 内部缩放；低功耗设备继续保留 `[min(dpr,1.25), 1.0]` 有界降档
- **降低周期性卡顿源**：石碑非聚焦/聚焦刻纹刷新频率从 10/8fps 降到 6fps，Bloom mip 层数 6 → 4
- **保留**：分形星球 96×64 分段、MSAA 2×

## Capabilities

### New Capabilities

（无）

### Modified Capabilities

- `render-performance`: 调整抗锯齿与自适应分辨率需求（2× MSAA + 1.25× 超采样、启动宽限期与可恢复的降档阈值）。

## Impact

- 修改 `components/canvas/AbyssCanvas.tsx`、`lib/three/postEffects.ts`。
- 不新增依赖；除分辨率/抗锯齿策略外不改变场景视觉与交互。
