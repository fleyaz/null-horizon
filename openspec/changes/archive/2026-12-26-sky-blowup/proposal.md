# Proposal

## Why

用户希望把「超级巨大的 NS 方程爆破解」放进星空，作为深渊之上的天文级异象。参考图确定的方向不是烟花式爆炸，而是：**占据整片天空的巨型环形涡旋隧道**——同心流线层纹、内缘撕裂的湍流云墙、中心亮核，以及一道从左上斜贯右下的白色光束；画面以极小的前景剪影衬托尺度。

本 change 用纯程序化着色器把这一异象放进现有深空背景中：在远景天空渲染一个巨型环形有限时间奇点（涡环爆破解），与现有分形星球、星空、深渊井、石碑共存；最完整地出现在 `CAM_03 BIFURCATION` 的开阔天空，`CAM_01 VOID` 中从星球地平线上方露出巨大环弧并延伸至画面上缘。遵循项目「零人类图像」原则，尺度参照由现有黑曜石碑承担，不加入人物剪影。

## What Changes

- **新增 `lib/three/navierStokesBlowup.ts`**：远景天空中的巨型环形 NS 爆破解。
  - **巨型涡环隧道盘面**（面向镜头的 220 单位程序化平面，位于约 z=-250 的深空）：中心为明亮的「奇点喉」核区；内缘经 domain-warp FBM 撕成不规则的积云状湍流环；盘面由差速旋转的对数/极坐标流线带构成——多层细密同心条纹、向内加速的涡丝、剪切雾化层，外缘渐隐入星空。
  - **NS 爆破解语义**：近内缘处涡量/亮度增强（有限时间奇点），层级细丝向内拉伸坍缩，叠加缓慢的内向呼吸脉冲与湍流演化；不是火焰或烟花，而是冷静的流体奇点。
  - **斜向爆破解光束**：单独的加色混合平面，经过环形中心、自左上斜穿至右下；极细亮核 + 高斯光晕 + 轻微闪烁，受 Bloom 影响形成电影感光束；渲染在环盘之上、行星/石碑/深渊之后。
  - 配色沿用 `sceneConfig.palette`（ink / signal / stoneLight / stone），低饱和冷青灰，不引入暖色。
- **场景配置 `skyBlowup`**：新增位置（x/y/z）、整体缩放、强度、湍流强度、旋转速度、核心辉光、光束强度、光束角度、光束宽度字段与默认值。
- **集成进 `AbyssCanvas`**：场景初始化时创建并加入场景；逐帧传入时间、配置和 reducedMotion；卸载时释放；不改动相机、石碑、音频逻辑。
- **调试面板**：`/?debug` 新增 `NS Sky Blow-up` 文件夹，所有数值滑块带 `↺` 单控重置，实时生效并接入现有 localStorage 持久化与 Reset Defaults。
- **性能与降级**：单个远景透明盘 + 一个光束平面（2 个 draw call），无每帧分配；低功耗设备减少 FBM 八度数；`prefers-reduced-motion` 下冻结旋转/湍流/闪烁动画。
- 不新增依赖、不新增图片/视频等静态资源。

## Capabilities

### New Capabilities

- `sky-blowup`: 星空中的巨型环形 NS 爆破解异象（环形涡旋隧道、奇点核、斜向光束）、动画与 reduced-motion/低功耗行为、以及调试面板控制。

### Modified Capabilities

- `fractal-abyss`: 扩展 `Live Art-Direction Debug Panel` 需求，使 `/?debug` 同时支持天空 NS 爆破解参数调节（保留全部既有场景）。

## Impact

- 新增 `lib/three/navierStokesBlowup.ts`。
- 修改 `lib/config/sceneConfig.ts`（`skyBlowup` 配置）、`components/canvas/AbyssCanvas.tsx`（创建/更新/释放）、`lib/three/debugPanel.ts`（新分组滑块）。
- 不新增依赖与静态资源；不改变现有相机机位、音频、石碑、粒子行为。
