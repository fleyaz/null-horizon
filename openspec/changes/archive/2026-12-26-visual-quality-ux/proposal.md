# Proposal

## Why

当前画面存在明显锯齿（后处理 composer 的离屏渲染目标未开启多重采样），画质与流畅度的取舍也偏保守；左下角机位设置栏无法隐藏；AXIOM 以全屏模态弹窗出现，关闭后还会跳回 `CAM_01`，奇点场景几乎看不清；`ARCHIVE` 碑文文字偏小、背景偏亮，且背景中其他石碑的刻纹会与当前展品混淆。需要一轮画质与交互体验的综合打磨。

## What Changes

- **抗锯齿与画质/流畅度自适应平衡**：
  - 为 postprocessing 的 `EffectComposer` 开启 4× 多重采样抗锯齿（WebGL2），低功耗直渲染路径同样启用画布 MSAA；
  - 桌面 DPR 档位调整为 `[2, 1.5, 1.25, 1.0]`：高质量起步，持续低帧时自动降档，恢复后缓慢回升；运动期内部缩放改为 0.8×；
  - 分形星球几何恢复 96×64 分段、Bloom mip 层数调至 6、石碑纹理各向异性过滤 4×；
  - 聚焦石碑刻纹分辨率提升至 512×768（桌面）。
- **左下角机位栏可隐藏**：新增折叠按钮；收起后只保留显示当前机位的小胶囊按钮，点击恢复完整控制。`LOCK CAM` 与维度折叠功能保持不变。
- **AXIOM / `SINGULARITY` 重构**：
  - 取消全屏模态弹窗与大底板；改为无边框、不阻挡交互的悬浮碑文，直接叠在奇点场景之上；
  - 新增 `axiomOpen` 状态：`: [ HIDE ]` 或 `Esc` 只隐藏碑文，机位保持 `SINGULARITY`；再次选择 `CAM_05` 或顶部 `AXIOM` 可重新显示。
- **`ARCHIVE` 碑文可读性与聚焦隔离**：
  - 字号整体放大，BSM 与 Attention 公式改为两行对齐排版，桌面面板加宽；
  - 加强径向暗影并提高文字对比度（仍保持无边框/无卡片）；
  - 聚焦展品时其余石碑与线框淡出至近乎不可见并暂停其纹理更新，消除背景刻纹与当前展品不匹配的问题。

## Capabilities

### New Capabilities

- `hud-controls`: 可折叠机位控制栏，以及 `SINGULARITY` 下非遮挡式的 AXIOM 悬浮碑文行为。

### Modified Capabilities

- `render-performance`: 增加多重采样抗锯齿、更高的自适应 DPR 档位与画质/流畅度平衡策略。
- `stele-oracle`: 提升聚焦石碑刻纹分辨率与 Archive 可读性，增加聚焦时的背景石碑隔离行为。

## Impact

- 修改 `components/canvas/AbyssCanvas.tsx`、`lib/three/postEffects.ts`、`lib/three/fractalBackdrop.ts`、`lib/three/knowledgeShards.ts`、`components/hud/CameraBar.tsx`、`components/hud/AxiomModal.tsx`、`components/hud/ExhibitDrawer.tsx`、`lib/state/abyssStore.ts`、`lib/data/exhibits.ts`。
- 不新增外部依赖；保持静态导出兼容；已核实代码中不存在 “Shannon” 文案，背景不匹配来自其他可见石碑，现通过聚焦隔离解决。
