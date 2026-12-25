# Design: Abyss Vertigo & Self-Similar Fractal Zoom

## 1. Infinite Log-Scale Mandelbrot Zoom Shader (`lib/three/fractalBackdrop.ts`)
- 在场景深渊底部/背景挂载一个随相机朝向或覆盖深渊底部的全尺度平面/穹顶（`FractalBackdrop`），使用自定义 `ShaderMaterial`：
  - **Dual-Octave Self-Similar Blending**：维护单调递增的 `uZoomTime`（由时间 `elapsed * speed` + 相机切换/滚轮累积的 `scrollDepth` 驱动，**永远正向递增**，保证无论切换什么机位或向前/向后滚动，都在持续进入更微观结构）。
  - 计算两个错开半个周期的对数缩放层级：`z1 = fract(uZoomTime)` 与 `z2 = fract(uZoomTime + 0.5)`，缩放倍率 `pow(periodScale, z)`（例如 `periodScale = 18.0`），中心锁定海马谷/费根鲍姆自相似点 `vec2(-0.743643887037151, 0.13182590420533)`，并叠加与 `z` 耦合的微弱对数旋转（增强螺旋晕眩）。
  - 在边缘平滑窗口 `sin(PI * z)` 下混合两层曼德博迭代结果，彻底消除周期跳变，实现视觉上永无止境的微观坠落。
  - **着色风格**：高对比纯黑分形内部（`#030508`）+ 冰川银白 `#E6EEF8` 与极地冰青 `#7DD3FC` 细密边界触须，边缘带深渊径向暗角衰减。

## 2. Log-Scale Infinite Looping Abyss Well (`lib/three/abyssWell.ts`)
- 保留 7～10 层同心肋纹石环，但不再固定静止在原地：
  - 每层拥有归一化深度相位 `p_i = fract(i / N - wellPhase)`（随 `uZoomTime` 同步推进）。
  - 半径 `r = baseRadius * pow(scaleDecay, p_i * N)`，高度 `y = -p_i * totalDepth + topOffset`。
  - 越往深处角速度越快（`rotSpeed * (1.0 + p_i * 3.2)`），并在最顶端（`p_i < 0.12`）与最底端（`p_i > 0.88`）通过材质透明度平滑淡入淡出，消除瞬移突兀感。

## 3. Curl-Noise Chaos Filaments (`lib/three/atmosphere.ts`)
- 移除 `PointsMaterial` 普通圆点粒子，改用 `THREE.LineSegments`（每条光丝由头尾 2 个顶点组成，共 600～900 条，移动端减半）：
  - 在 CPU 或 Vertex Shader 中以伪 3D Curl/Helix 速度场更新每条光丝位置，尾点滞后于头点形成动态拉伸长短；
  - 颜色使用 `#7DD3FC` 与 `#E6EEF8` 混合，整体透明度克制（`0.22 ~ 0.45`），确保前景 `MorphManifold`（Mandelbrot ↔ Logistic 3D 转换）清晰锐利。

## 4. Config & Debug Integration
- 在 `lib/config/sceneConfig.ts` 中新增 `vertigo` 配置段：
  - `zoomSpeed: number`（默认 `0.065`）
  - `periodScale: number`（默认 `16.0`）
  - `spiralTwist: number`（默认 `0.45`）
  - `filamentCount: number`（默认 `720`）
- 在 `lib/three/debugPanel.ts` 中新增 `Abyss Vertigo` 文件夹绑定上述参数。
- 在 `components/canvas/AbyssCanvas.tsx` 中监听 `wheel` 事件（无论上滚还是下滚，均将 `Math.abs(deltaY)` 转化为正向微观深入脉冲，实现“无论前进还是返回都在进入更微观结构”）。
