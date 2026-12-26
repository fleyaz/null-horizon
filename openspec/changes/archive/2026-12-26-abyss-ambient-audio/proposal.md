# Proposal

## Why

网站的视觉与交互已经完整，但还缺少声音维度来强化「深渊 / 宇宙 / 辐射」的沉浸感。用户此前通过离线样本试听比较了 A（Deep Void）、B（Ionized Field）、C（Pulsar Echo）与 D（AB Hybrid），最终选择 **AB 之间** 的方向：A 的低频宇宙基底 + B 的电子载波、环形调制与明显的「劈里啪啦」盖革式辐射颗粒。用户明确不采用 Suno / AI 生成音频，要求直接以实时 Web Audio 程序化合成实现。

## What Changes

- **实时程序化氛围音乐引擎**（无旋律、循环、太空电子辐射风格）：使用浏览器原生 Web Audio API 合成 AB 混合方案，不引入音频库依赖：
  - 低频 sub drone 簇（43.65 / 55 / 65.4 / 87.3 Hz，带缓慢呼吸 swell）
  - 粉噪「宇宙风」（230 / 560 / 1020 Hz 带通多频段）
  - 非谐波电子载波（110 / 173 / 257 / 389 / 601 / 911 Hz，带轻微颤动与振幅 LFO）
  - 环形调制静电（2100 Hz 带通噪声 × 约 0.7 Hz 慢速起伏）
  - **盖革式辐射颗粒**：泊松到达的超短带通噪声咔哒（0.3–1.6 ms 衰减）、死区、成簇爆发和连续微颗粒尘埃；保持干脆的「劈里啪啦」质感，不使用音调式衰减
  - 高频微光泛音与程序化空间混响
- **首次手势后自动淡入**：默认开启，但严格在用户首次交互（指针、键盘、触摸）后才创建/恢复 AudioContext，并在约 2.5 秒内从静音淡入；不阻塞首屏。
- **顶部导航栏 SOUND 开关**：在右上角导航胶囊中加入 SOUND 控件（`aria-pressed`），关闭时平滑淡出并挂起音频上下文，重新开启时恢复；首次点击该开关不会产生不必要的启动。
- **滚动速度驱动音乐变化**：滚轮速度越快，辐射颗粒密度与成簇程度、低频 swell、电子载波与微光强度越高，采用快起慢落平滑；**LOCK CAM 激活时仍生效**（缩放脉冲仍然推进）。
- **场景状态联动**：不同机位/分区调整各层比例（VOID / MANDELBROT / BIFURCATION / ARCHIVE / SINGULARITY）；进入 **AXIOM** 时应用 skill 的水下滤波链（480 Hz / 820 Hz 双低通、170 Hz 低频提升、低通卷积混响），0.72 秒平滑过渡。
- **调试面板 Audio 分组**：`/?debug` 新增 Audio 分组，可实时调总音量、各层增益、辐射速率/增益/成簇度、混响混合、滚动灵敏度；沿用每滑块 `↺` 重置与 localStorage 持久化。
- **安全与降级**：主输出经压缩限幅；低功耗设备减少载波/泛音数量、缩短卷积脉冲与咔哒缓冲池；AudioContext 不可用时静默跳过且不影响页面。
- **清理**：移除临时试听资产 `audio-samples/` 与 `public/audio-samples/`（离线样本已定稿为 AB 混合参数并写入实时引擎），不提交 WAV 文件。

## Capabilities

### New Capabilities

- `ambient-audio`: 程序化氛围声景、首次手势淡入与顶部导航 SOUND 开关、滚动速度响应、场景状态联动与 AXIOM 水下滤波、输出安全与降级、Audio 调试分组与持久化。

### Modified Capabilities

（无。既有 `hud-controls`、`fractal-abyss` 等需求不被修改；音频相关行为全部由新的 `ambient-audio` 能力承载。）

## Impact

- 新增 `lib/audio/abyssAudio.ts`（音频引擎单例）。
- 修改 `lib/config/sceneConfig.ts`（新增 `audio` 配置块）、`lib/state/abyssStore.ts`（`soundEnabled` 状态）、`components/hud/TopNav.tsx`（SOUND 控件与引擎挂载）、`components/canvas/AbyssCanvas.tsx`（挂接配置与滚轮脉冲）、`lib/three/debugPanel.ts`（Audio 分组）。
- 不新增依赖、不新增网络请求、不新增静态音频资源；与 `render-clarity-tuning` 的未提交修改共存，不改动其渲染逻辑。
