# Proposal

## Why

1. **机位切换开头跳一下**：`cameraDirector` 对相机位置使用球面弧线与临界阻尼，但观察目标（look target）是按世界坐标 Cartesian 直接阻尼的。各机位目标点距离差异很大（近目标 ~5 单位，ZENITH 远目标 ~100 单位），切换时目标点短时间移动会让视线方向在开头产生很大的角速度（实测 ARCHIVE→SINGULARITY 约 7.6°/帧、SINGULARITY→ZENITH 约 16°/帧），看起来就是开头猛跳一下；同时桌面端相机一开始运动就把渲染 DPR 从静止超采样分辨率切到 0.8×（画布 1575→1260 宽），切换开始/结束各出现一次清晰度跳变。
2. **左右两个 HUD 栏目重复且分散**：左下 CameraBar 与右上 TopNav（SANCTUM/ARCHIVE/AXIOM + SOUND）各自承担一部分导航/控制，视觉上分散、在部分视口容易互相挤压。用户希望融合为一个可折叠的栏目。

## What Changes

- **视线方向角阻尼**：相机导演不再直接阻尼 look target 的笛卡尔坐标，而是把目标方向拆成 lookYaw / lookPitch / lookDist 三个与相机位置同特性的临界阻尼通道，位置移动、视线旋转、FOV、roll 全部以一致平滑时间过渡；ARCHIVE 刚性锁定仍通过 lockBlend 保持。
- **切换期间分辨率恒定**：移除桌面端相机运动时的 0.8× 内部缩放（`MOTION_SCALE`），机位切换开始/结束不再改变像素比，避免清晰度跳变；低功耗设备的自适应档位仅按持续帧时间缓慢调整，不由相机运动触发。
- **统一可折叠 CONTROL DECK（最终放在左下角）**：移除原左下 CameraBar、右上独立导航胶囊以及 SANCTUM / ARCHIVE / AXIOM 三个分区选项，改为左下角单一 `Control Deck`：
  - 仅包含 SOUND 开关、6 个机位选择、LOCK CAM、DIMENSION FOLD 滑块（机位列表已足够导航）；
  - 左上角仅保留 FRACTAL ABYSS 品牌与坐标/当前机位状态；
  - 支持折叠为左下紧凑胶囊（显示当前分区/机位 + 迷你 SOUND 开关），再次点击恢复；窄屏（<760px）默认折叠；右上角完全留空；
  - 保留 `data-sound-toggle`、`aria-pressed`、`aria-expanded`、`aria-label` 与文本 scramble 效果。
- **天空巨构在所有机位持续存在**：用户不希望 CAM_01–05 隐藏大天体。改为所有机位都渲染第一版环形巨构 + 光束，并按机位设置存在强度（ZENITH 1.0、VOID 0.85、MANDELBROT 0.6、BIFURCATION 0.2、ARCHIVE 0.6、SINGULARITY 0.6；1–5 与 6 共用同一组天空参数，仅渲染强度不同，BIFURCATION 因相机处于巨构近场单独压低避免洗白），在切换时平滑混合，避免天体弹出/消失；ZENITH 仍只隔离前景层（井/流形/石碑/大气/远景环星），保留本星前景。
- **ARCHIVE 构图左右互换**：聚焦石碑时把相机锚点移到石碑轴右侧（`ARCHIVE_TANGENT_OFFSET = -0.8`，相机局部 `(0.8, 0.35, 3.05)`），让石碑落在画面左侧、文字/公式面板保持在右侧，避免文字盖在石碑上。
- **CAM_03 BIFURCATION 重新取景**：按用户建议改从另一侧跨过深渊向右看（`position [-8.5, 1.8, 11.5]`、`target [-1.95, 1.7, 0.16]`、FOV 32），让分叉树/石碑位于画面中部偏右，而持续存在的天空巨构退到左侧背景，不再与主体混在一起。
- **Control Deck 层级**：右上 Control Deck 位于抽屉/弹窗之上（z-50），ARCHIVE 展品抽屉打开时仍可点击切换机位、收起面板或切换声音，避免旧布局被右侧抽屉遮挡的问题。
- **调试 Apply 工作流**：`/?debug` 的修改仅为实时预览，不再自动持久化；新增 `Apply Config` 按钮把当前配置写入 `abyss:applied-config:v1` 作为站点实际配置，正常页面与每次进入 `/?debug` 都从该 applied 配置初始化（未 Apply 的预览刷新即丢弃）；`Reset Defaults` 恢复默认并清空 applied 配置；修复每滑块 `↺` 按钮 CSS 宽度（此前被 lil-gui 的 `width:100%` 覆盖，把滑动条挤成 2px），恢复所有参数滑动条拖动调参。
- **调试面板与实际参数对齐**：`DEBUG_STORAGE_KEY` 升到 `abyss:debug-config:v2`，忽略旧版残留快照；相机 target 滑块范围按默认值动态外扩，覆盖 ZENITH 的远端目标（`target.z = -88.8`），避免滑块范围截断导致显示/拖动与实际不一致。
- 不新增依赖；不改变机位配置或音频图。

## Capabilities

### Modified Capabilities

- `camera-lens-language`: 更新弧线阻尼需求，明确视线方向按角度阻尼，消除切换开头的角速度尖峰。
- `render-performance`: 更新抗锯齿/自适应渲染需求，切换期间保持恒定 DPR，不再使用运动 0.8× 缩放。
- `hud-controls`: 左下 CameraBar 与右上导航融合为单一可折叠 Control Deck，保留全部操作与可访问性。
- `sky-blowup`: 天空巨构改为所有机位持续存在（按机位平滑调强度），ZENITH 仅保留前景隔离。

## Impact

- 修改 `lib/three/cameraDirector.ts`、`components/canvas/AbyssCanvas.tsx`、`components/hud/TopNav.tsx`、`app/page.tsx`；新增 `components/hud/ControlDock.tsx`，删除 `components/hud/CameraBar.tsx`。
- 不新增依赖与静态资源。
