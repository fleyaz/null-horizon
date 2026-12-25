# Design: Fractal Abyss Sanctum

## 1. Visual & Spatial Architecture (Phase 1 & 2 Lock)

### 1.1 Palette & Typography
- **Void Background (`bg`)**: `#030508`
- **Weathered Basalt (`stone`)**: `#161B22` / `#3B4351`
- **Glacial Ink (`ink`)**: `#E6EEF8`
- **Signal Cyan (`signal`)**: `#7DD3FC`（唯一高频强调色，用于分形边界、分岔节点、激活胶囊与激光刻度）
- **Typography**:
  - Display / Axiom Titles: `Cormorant Garamond`（冷峻古典衬线体）
  - Coordinates / Telemetry / Tags: `JetBrains Mono`（精密等宽字体，支持 `tabular-nums`）

### 1.2 3D Spatial Layout (The Fractal Abyss)
1. **Recursive Ribbed Well (`AbyssWellGroup`)**:
   - 7 层嵌套同心肋纹圆环（Procedural `CylinderGeometry` / `RingGeometry` + 纵向凹凸肋条法线贴图），沿 $-Y$ 轴逐层按比例 $1/\delta$（Feigenbaum 启发比例）向深渊收缩并带有微弱相位旋转。
   - 外圈呈现风化玄武岩冷硬质感，越接近井底，金属度与自发光边界渐强，无缝融入井心分形场。
2. **Mandelbrot ↔ Logistic 3D Morph Manifold (`MorphManifoldGroup`)**:
   - **数学同构映射**：$c = \frac{r}{2}\left(1 - \frac{r}{2}\right)$，将逻辑斯特映射区间 $r \in [2.0, 4.0]$ 映射到曼德博实轴 $c \in [-2.0, 0.0]$。
   - **双态 3D 粒子流形（`Points` + Custom GLSL Vertex/Fragment Shader）**：
     - `uMorph = 0.0`（Mandelbrot 态）：粒子铺展在井底 $XZ$ 水平复平面，勾勒曼德博边界、心形区与各级球泡自相似螺旋；
     - `uMorph = 1.0`（Logistic 态）：粒子沿 $+Y$ 轴与 $Z$ 迭代相位轴垂直升起，展开为三维逻辑斯特倍周期分岔树（$1 \to 2 \to 4 \to 8 \to \text{Chaos}$），且每个分岔节点正对下方曼德博球泡中心，辅以极细垂直光丝连接。
   - **自相似微粒流**：井心持续有高密度冰青粒子沿对数螺旋缓慢上升并在井口边缘消散。
3. **Knowledge Shards (`KnowledgeShardsGroup`)**:
   - 5 块极薄黑曜石/磨砂半透明晶片沿对数螺旋悬浮于井口上方（`y > 0`），分别对应首批 5 个核心数学/算法展品：
     1. `EX_01 · EULER`（欧拉恒等式与复平面旋转）
     2. `EX_02 · LOGISTIC ↔ MANDELBROT`（倍周期分岔与分形同构）
     3. `EX_03 · BSM`（随机微积分与布莱克-斯科尔斯偏微分曲面）
     4. `EX_04 · APT`（套利定价理论与多因子线性子空间）
     5. `EX_05 · TRANSFORMER`（高维注意力流形与信号几何）
   - 每块晶片拥有独立原点 Pivot 与名称（`shard_01` ~ `shard_05`），支持射线拾取、`hover` 悬浮微倾与选定状态描边。
4. **Volumetric Light Shaft (`GodRayMesh`)**:
   - 单道垂直穿透井心的冷白体积光柱（自定义菲涅耳边缘衰减 Shader）+ 缓降微尘粒子。

## 2. Camera Director & 5-View Narrative

相机切换统一由 `CameraDirector`（阻尼插值 + 鼠标四层空间视差）控制，禁止硬切：

| 机位 ID | 对应页面/状态 | 目标构图 | `uMorph` 目标值 |
| :--- | :--- | :--- | :--- |
| `CAM_01 · VOID` | 默认首页 (`SANCTUM`) | 井口斜俯视，展示深渊肋纹、顶光光柱与螺旋晶片全貌 | `0.35`（半展开悬浮态） |
| `CAM_02 · MANDELBROT` | 复平面观测 | 垂直高空俯视井心，呈现完整曼德博自相似边界 | `0.0`（坍缩至 $XZ$ 平面） |
| `CAM_03 · BIFURCATION` | 维度转换观测 | 贴近井径侧切平视，展示逻辑斯特分岔树垂直升起与实轴对齐 | `1.0`（完全展开为 3D 分岔树） |
| `CAM_04 · ARCHIVE` | 展品详情 (`ARCHIVE`) | 推近当前选中的知识晶片，背景深渊虚化为冷暗衬底 | `0.65` |
| `CAM_05 · SINGULARITY` | 理念页 (`AXIOM`) | 沉入深渊奇点内部，四周为纯粹流动的分形微粒流 | `0.85` |

## 3. Code Architecture & Collaboration Boundary (Antigravity ↔ DeepSeek)

为方便核心 3D 引擎与上层 UI 并行开发，采用**单向状态桥接（`SceneStore` / Event Bus）**解耦：

```text
app/
├── layout.tsx                  # [DeepSeek] 字体加载 (Cormorant Garamond + JetBrains Mono)、全局元数据
├── page.tsx                    # [DeepSeek] 组装 <AbyssCanvas /> + <HudOverlay />
components/
├── canvas/
│   └── AbyssCanvas.tsx         # [Core] 单例 Three.js 挂载、Resize/DPR 降级、/?debug 挂载
├── hud/                        # [DeepSeek] 纯 React + Tailwind 悬浮 HUD（不直接操作 Three.js）
│   ├── TopNav.tsx              # SANCTUM / ARCHIVE / AXIOM 导航 + TextScramble
│   ├── CameraBar.tsx           # 左下角 CAM_01 ~ CAM_05 切换器 + 维度折叠进度条
│   ├── ExhibitDrawer.tsx       # ARCHIVE 展品详情面板（公式、简介、交互参数预览）
│   ├── AxiomModal.tsx          # AXIOM 无人真理宣言与技术栈说明
│   └── LoadingVeil.tsx         # 3.5s 超时兜底加载幕布
lib/
├── config/
│   └── sceneConfig.ts          # [Core] 所有可调参数唯一真源（供 /?debug 导出回写）
├── state/
│   └── abyssStore.ts           # [Shared Contract] 轻量状态：activeCam, activeExhibitId, morphProgress, hoveredShard
├── three/                      # [Core] 原生 Three.js 模块（井壁、Morph 流形、晶片、灯光、后处理、Debug）
├── fx/                         # [Core] 移植自 .agents/skills/ 的 scramble / parallax / outline-fisheye
└── data/
    └── exhibits.ts             # [DeepSeek] 5 个数学展品的结构化数据、公式 LaTeX/文本、描述
```

### 接口契约 (`lib/state/abyssStore.ts`)
UI 组件（DeepSeek 负责）仅通过 `abyssStore` 读写以下状态，无需接触 Three.js 内部对象：
- `cameraPreset: 'VOID' | 'MANDELBROT' | 'BIFURCATION' | 'ARCHIVE' | 'SINGULARITY'`
- `morphOverride: number | null`（`null` 表示跟随机位自动插值，`0..1` 表示用户手动拖动维度折叠）
- `activeExhibitId: string | null`（`'euler' | 'logistic-mandelbrot' | 'bsm' | 'apt' | 'transformer'`）
- `hoveredExhibitId: string | null`
- `isReady: boolean`

## 4. Production & Performance Safeguards
- **Loader Timeout**: `Promise.race([sceneInit, timeout(3500)])`，超时强制揭幕，绝不卡死在加载页。
- **Low-Power Mobile**: `(pointer: coarse)` 或宽度 `<= 820px` 时，DPR 上限锁定 `1.25`，粒子数减半，关闭高开销后处理通道。
- **Reduced Motion**: 监听 `prefers-reduced-motion: reduce`，关闭抖动描边与视差，机位切换缩短过渡时间。
- **Debug Gate**: `/?debug` 仅在 URL 包含 `debug` 参数且处于开发环境（或显式开启）时初始化 `lil-gui` 与 `Copy Config JSON` 工具。
