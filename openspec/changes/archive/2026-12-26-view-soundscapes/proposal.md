# Proposal

## Why

`abyss-ambient-audio` 已提供统一的 AB 混合氛围声景，但五个机位之间目前只靠细微的音量配比和 AXIOM 水下滤波区分，听感差异不够明显；同时滚轮速度对音效的调制虽然已经接通（包括 LOCK CAM 时），但变化偏克制，用户感知较弱。本次为每个视角设计独立的「声场身份」与切换音效，并显着加强滚动 ↔ 音频的联动。

## What Changes

- **五个视角的专属声场**
  - **CAM_01 VOID**：保留 AB 混合基准（深空真空、最平衡的母体声场）。
  - **CAM_02 MANDELBROT**：更亮、更宽的分形晶体声场——增强 shimmer、降低 sub；新增只喂给 shimmer 与辐射颗粒的立体声乒乓反馈延迟（约 235 ms / 353 ms，反馈 0.30）与 2 个高频晶体泛音。
  - **CAM_03 BIFURCATION**：倍周期脉冲声场——电子载波更突出、风噪更低；新增极低音量的 64→44 Hz 软脉冲，间隔按 1.2 s → 0.6 s → 0.3 s → 0.15 s 分段减半（20 s 循环），像混沌心跳。
  - **CAM_04 ARCHIVE**：石碑近景的「石质静室」——大幅压低风噪、颗粒、shimmer 与混响，新增 196 Hz 近频双振荡（约 0.7 Hz 慢拍频、480 Hz 低通）的温暖石体共振。
  - **CAM_05 SINGULARITY / AXIOM**：保留水下滤波链，叠加 30 Hz 级超低频压力下潜层（30.5 / 36.8 Hz 缓慢 swell），颗粒被压成钝的声呐式脉冲。
- **机位切换「调谐扫频」**：切换 `cameraPreset` 时播放约 0.8 s 的低音量带通噪声扫频 + 轻低频 thump；向更深机位切换用下行扫频，返回用上行扫频；路由经过总输入，因此切入/切出 AXIOM 时自然经过水下链；首次加载和重复点击当前机位不触发。
- **显着加强滚动 ↔ 音频联动**
  - 滚轮驱动连续带通噪声「zoom whoosh」（中心频率与增益随滚动能量实时上升）、受节流的低频软 thump、更高/更亮的颗粒 playbackRate 与振幅。
  - 颗粒发射率 ×(1 + 3.2E)、成簇概率和簇大小增加、sub/carrier/shimmer/micro 增益提升、混响略增；能量上限 1.2 → 1.5，衰减约 1.4 s，快滚与慢滚差异明显；LOCK CAM 时同样生效。
  - 滚动触发机位切换时同时触发调谐扫频，动作与声音形成闭环。
- **调试与安全**：Audio 分组新增 `viewFxMix`（专属层总强度）与 `transitionGain`（切换扫频强度）滑块（带 `↺` 与持久化）；低功耗设备减少专属层声部；各视角 RMS 校准到当前干声 −18.5 dBFS 附近 ±2.5 dB，主输出保持限幅。

## Capabilities

### Modified Capabilities

- `ambient-audio`: 更新滚动响应与场景/视角适配需求，新增各视角专属声场、机位切换扫频以及专属层调试与响度一致性需求。

## Impact

- 修改 `lib/audio/abyssAudio.ts`、`lib/config/sceneConfig.ts`、`lib/three/debugPanel.ts`。
- 不新增依赖、不新增音频文件、不改变现有导航/相机逻辑。
- 本次不涉及视觉渲染或 `AbyssCanvas` 的 wheel 逻辑（沿用现有 `pulseScroll` 入口）。
