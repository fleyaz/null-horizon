# Proposal: Abyss Vertigo & Self-Similar Fractal Zoom

## Why
当前深渊背景仅有 7 层静态衰减石环与普通圆形散点粒子，缺乏“一眼看下去就失重坠落”的**深渊晕眩感（Vertigo）**与**“无论前进还是返回，永远进入更微观自相似结构”**的无限递归体验。

## What Changes
1. **无限自相似分形深渊背景（GLSL Dual-Octave Mandelbrot Deep-Zoom）**：
   - 将井底与背景替换为实时 GLSL 曼德博自相似缩放 Shader（取纯黑空洞与细密分形螺旋触须结构，沿用 `#030508` / `#E6EEF8` / `#7DD3FC` 冷色调）。
   - 采用双八度对数尺度循环混合（Log-Scale Periodic Zoom，锁定费根鲍姆/自相似螺旋点 $c \approx (-1.401155, 0)$ 或 $(-0.743643, 0.131825)$），实现**只进不退、永无止境的微观坠落感**（镜头切换、时间推移与滚轮均单向推进微观深度 `zoomPhase`）。
2. **对数循环肋纹隧道（Infinite Droste Well Rings）**：
   - 将 `AbyssWell` 7 层肋纹石环改为**对数尺度无限循环**：随着 `zoomPhase` 推进，每一层石环向上/向镜头扩张并淡出，越过阈值后无缝重置回最深处继续收缩，与分形背景的缩放节奏同步，形成强烈的空间晕眩感。
3. **混沌光丝替代普通圆点粒子（Curl-Noise Filaments）**：
   - 将 `atmosphere.ts` 中普通 `PointsMaterial` 圆点升级为 **Curl-Noise 极细长光丝轨迹（`LineSegments`）**，沿井壁螺旋流动、拉伸、渐隐，强化“流动的混沌”质感，同时不遮挡前景的 Mandelbrot ↔ Logistic 三维转换流形。

## Capabilities
- `abyss-vertigo`: 无限对数循环深渊井、双八度 GLSL 曼德博微观缩放背景，以及卷曲噪声光丝混沌流。
