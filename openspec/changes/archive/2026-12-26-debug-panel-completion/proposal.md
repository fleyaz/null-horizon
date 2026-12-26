# Proposal

## Why

项目 `3d-art-direction-workflow` skill 的 Phase 5 要求 `/?debug` 调参面板能够覆盖构图/相机、Rig 手感、镜头后处理、灯光与所有可调数值，并支持参数持久化与导出回写。当前 `debugPanel.ts` 仅绑定了部分参数：缺少五个机位的 position/target/FOV/roll、石碑轨道半径与高度，部分已存在的滑块对只读一次的几何参数无效，且没有 localStorage 持久化，也没有在加载存档前初始化场景。

## What Changes

- **补全 `/?debug` 面板分组与参数**：
  - 新增 `Cameras` 分组：五个机位各自可调 position XYZ、target XYZ、FOV、roll、morph，改动实时写回 `sceneConfig.cameras`；
  - 补全 `Knowledge Shards (Rig)`：orbitRadius、baseHeight、heightStep、springStiffness、springDamping、hoverTilt、orbitSpeed，全部实时生效（`knowledgeShards` 改为每帧根据 config 计算轨道基础位置）；
  - `Abyss Well`：baseRadius、scaleDecay、depthStep、rotationSpeed；`Mandelbrot ↔ Logistic`：pointSize、tetherOpacity；`Stylized Lens`：fisheyeStrength、chromaticAberration、bloomIntensity；`Light & Fog`：ambient/shaft/rim 强度与 fogDensity；`Spatial Parallax` 与 `Abyss Vertigo` 实时参数保持完整。
  - 排除需要重建场景资源的结构性参数（ringCount、ribCount、particleCount、filamentCount、shaftRadius 等）与跨模块调色板颜色，并在设计文档中说明。
- **持久化与重置**：
  - 新增本地持久化模块，面板任意改动写入 `localStorage`；页面加载时在创建各 3D 模块之前读取并合并到 config；
  - `Reset Defaults` 恢复 `defaultSceneConfig` 并清除本地存档；
  - `Copy Config JSON` 继续导出当前完整 config（含所有实时改动）；
  - 每个数值滑块右侧新增独立 `↺` 重置按钮，仅把该参数恢复为 `defaultSceneConfig` 默认值并实时生效、写回存档，不影响其他参数。
- **面板可用性**：分组有清晰命名，默认展开关键分组；保持 `?debug` 且仅开发环境启用。

## Capabilities

### New Capabilities

（无）

### Modified Capabilities

- `fractal-abyss`: 扩展 `Live Art-Direction Debug Panel (/?debug)` 需求，完整覆盖相机预设、实时可调参数、持久化重置与配置导出。

## Impact

- 修改 `lib/three/debugPanel.ts`、`components/canvas/AbyssCanvas.tsx`、`lib/three/knowledgeShards.ts`；新增 `lib/three/debugPersistence.ts`。
- 不新增外部依赖；不改变默认场景视觉、OpenSpec 主流程与静态导出。
