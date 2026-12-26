# Proposal

## Why

用户希望天空显示区有一个专门、干净、按构图美学设计的观看机位，并且第三机位 `BIFURCATION` 不再被天空异象与分形流形、石碑、远处天体混在一起而显得杂乱。此前尝试过严格 DSS 19 臂爆破解（多种视觉版本）后，用户决定**暂缓模型重设计**，先将天空异象恢复为第一版「巨型环形涡旋隧道 + 对角光束」，但**保留新增的 `CAM_06 · ZENITH` 专用机位、ZENITH 隔离与画面清理逻辑**。

## What Changes

- **天空异象模型恢复第一版**（`lib/three/navierStokesBlowup.ts` 恢复 95fc418 的环形涡旋 + 对角光束着色器，并保留 / 新增仅在 ZENITH 显示所需的淡入淡出），可配置项恢复为 `positionX/Y/Z, scale, intensity, turbulence, rotationSpeed, coreGlow, beamIntensity, beamAngle, beamWidth`。
- **保留专用机位 `CAM_06 · ZENITH`，改为「No Man's Sky 式近景巨构 + 本星前景」**：相机位置保持低机位，视线略微下压（target `[-12.15, -10.05, -88.8]`，FOV 50°），让本星（分形星球）地形与地平线占画面下方约三分之一（地平线靠近下方黄金分割）；环形异象默认 `position (40, 80.5, -180)`、`scale 2.4`、`intensity 1.5`、`turbulence 0`、`beamAngle 38°`、`beamWidth 1.05`（最终调试调校值），被放大并推出上/右画框，只露出朝向本星地平线压下的巨大弧线、同心层纹与撕裂内缘，斜向光束穿过右上黄金区域；只看到局部，从而读成离我们极近的巨构。
- **画面隔离**：天空异象**仅在 ZENITH 显示**；其他机位完全隐藏。ZENITH 中隐藏深渊井、Mandelbrot/Logistic 流形、知识石碑、大气丝线与远处环星/卫星，但**保留分形星球本体作为本星前景地形与地平线**；离开后恢复全部场景；ZENITH 禁用隐藏石碑拾取。
- **机位/音频接入保留**：CameraBar `CAM_06 · ZENITH`、滚轮序列、store 分区映射、调试面板 Cameras、音频 `PROFILES` 与 `CAMERA_ORDER` 保留 ZENITH 配置。
- **后处理恢复第一版参数**（Bloom 0.45 / 阈值 0.48 / levels 4、色差 0.0014、鱼眼 0.08、曝光 1.08），确保环形异象观感与第一版一致。
- **调试**：`NS Sky Blow-up` 恢复第一版 11 个滑块（位置 x/y/z、缩放、强度、湍流、旋转速度、核心辉光、光束强度/角度/宽度）；位置 X −40..90、Y −40..130、Z −340..−100、缩放 0.5..3.2 以覆盖 ZENITH 巨构构图。
- **微调 CAM_01 VOID**：目标点上移 0.5（`target [-3.2, -4.1, -0.6]`）、roll 由 −3.5° 减至 −2.0°，让右上角石碑/地平线不再顶到画框与导航栏，保持既有广角偏轴负 roll 气质。
- 严格 DSS 模型相关代码与 OpenSpec 变更不纳入本 change（后续由用户另行设计模型）。

## Capabilities

### Modified Capabilities

- `camera-lens-language`: 机位从五个扩展为六个，新增 `ZENITH` 黄金分割主视觉机位构图，BIFURCATION 不再叠加天空异象。
- `sky-blowup`: 保留第一版环形涡旋 + 光束异象，并新增 ZENITH 专属显示/场景隔离/机位接入需求。

## Impact

- 恢复 `lib/three/navierStokesBlowup.ts` 第一版实现并加可见性淡入淡出。
- 保留/调整 `components/canvas/AbyssCanvas.tsx`、`components/hud/CameraBar.tsx`、`lib/state/abyssStore.ts`、`lib/three/distantCosmos.ts`、`lib/audio/abyssAudio.ts`、`lib/config/sceneConfig.ts`、`lib/three/debugPanel.ts`、`lib/three/postEffects.ts`。
- 不新增依赖与静态资源；实测 ZENITH 约 117 fps（1260×696 DPR1 headless），低功耗 700×800 正常渲染。
- 后续模型重设计可在此 ZENITH 机位与隔离框架上替换 `navierStokesBlowup.ts`。
