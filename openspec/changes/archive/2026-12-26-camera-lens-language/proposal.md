# Proposal

## Why

当前五个机位的构图与镜头语言过于统一：多数机位位于中轴、主体居中、无倾斜、竖直 FOV 挤在 38–52 的标准焦段，且机位之间使用直线插值过渡，画面显得板正、缺少电影镜头感与机位个性。需要为每个机位建立独立的焦段、构图与倾斜语言，并提供有节奏的弧线过渡和跨画幅适配。

## What Changes

- 为五个机位重新配置位置、目标点、FOV、roll 与构图偏移：
  - `VOID`：中广角、偏左机位、负 roll 斜切地平线，卫星进入右上区域
  - `MANDELBROT`：大广角斜向俯视、正 roll，分形螺旋沿对角线展开
  - `BIFURCATION`：长焦压缩，地平线压低至画面下沿，左侧带环行星、右侧轨道卫星
  - `ARCHIVE`：中长焦、负 roll，展品对焦偏移到画面右三分点
  - `SINGULARITY`：超广角井内低位、大 roll，井环形成强汇聚线
- 相机位置过渡改为绕场景枢轴的球面弧线插值，并使用临界阻尼平滑（先慢、再快、再缓停），支持中途切换机位时速度连续无跳变
- 按视图宽高比换算竖直 FOV，在窄屏/竖屏下保持最小水平视野，避免广角构图被裁切
- 远景天体（带环行星、轨道卫星）的位置按新机位构图校准，确保在目标机位可见
- 保留 `LOCK CAM`、鼠标视差、`prefers-reduced-motion`（直接切换、无视差）与既有射线拾取/晶片聚焦行为
- 不在本轮范围：滚轮镜头反馈、呼吸漂移、按机位控制的 fisheye、景深、键盘快捷键、声音（留待后续 change）

## Capabilities

### New Capabilities

- `camera-lens-language`: 每个机位独立的焦段/构图/roll 镜头参数、球面弧线临界阻尼过渡，以及跨宽高比的视野适配。

### Modified Capabilities

（无）

## Impact

- `lib/config/sceneConfig.ts`：`CameraPresetConfig` 新增 `roll` 字段并重配五个机位参数
- `lib/three/cameraDirector.ts`：球面弧线过渡、临界阻尼通道、roll 与 ARCHIVE 三分点偏移、宽高比 FOV 换算
- `components/canvas/AbyssCanvas.tsx`：确认 resize 时 FOV/宽高比联动
- `lib/three/distantCosmos.ts`：按新机位构图校准远景天体位置
- 无新增依赖；不改变 `LOCK CAM` 与展品交互的对外状态契约
