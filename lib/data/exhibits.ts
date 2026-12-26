import type { ExhibitId } from '@/lib/state/abyssStore';

export type ExhibitMotif =
  | 'euler'
  | 'bifurcation'
  | 'stochastic'
  | 'ito'
  | 'attention';

export interface Exhibit {
  id: ExhibitId;
  code: string;
  title: string;
  formula: string; // KaTeX LaTeX source
  theorem: string; // scrambled theorem name shown under the formula
  detail: string;
  tags: string[];
  motif: ExhibitMotif;
}

export const exhibits: Exhibit[] = [
  {
    id: 'euler',
    code: 'EX_01',
    title: 'EULER',
    formula: 'e^{i\\pi} + 1 = 0',
    theorem: "Euler's Formula",
    detail:
      '五个基本常数在复平面原点处坍缩为单一等式。乘以 e^(iθ) 即绕原点旋转 θ 弧度：指数增长、圆周运动与相位周期，在此只是同一种结构的不同投影。',
    tags: ['COMPLEX PLANE', 'UNIT ROTATION', 'PHASE', 'INVARIANT'],
    motif: 'euler',
  },
  {
    id: 'logistic-mandelbrot',
    code: 'EX_02',
    title: 'LOGISTIC ↔ MANDELBROT',
    formula:
      '\\begin{aligned} x_{n+1} &= r\\,x_n(1 - x_n) \\\\ c &= \\frac{r}{2}\\!\\left(1 - \\frac{r}{2}\\right) \\end{aligned}',
    theorem: "Feigenbaum's Theorem",
    detail:
      '一维迭代映射 x ↦ r·x(1 − x) 在参数 r ∈ [2, 4] 上经历 1 → 2 → 4 → 8 的倍周期分岔，最终坠入混沌。经共轭映射 c = (r/2)(1 − r/2)，同一族轨道被折叠进复二次映射 z ↦ z² + c 的实轴：分岔树是曼德博集的垂直切片，每一处球泡都对应一条周期轨道。',
    tags: ['BIFURCATION', 'PERIOD DOUBLING', 'FEIGENBAUM', 'SELF-SIMILARITY'],
    motif: 'bifurcation',
  },
  {
    id: 'bsm',
    code: 'EX_03',
    title: 'BSM',
    formula:
      '\\begin{aligned} &\\frac{\\partial V}{\\partial t} + \\frac{1}{2}\\sigma^{2}S^{2}\\frac{\\partial^{2}V}{\\partial S^{2}} \\\\ &\\quad + rS\\frac{\\partial V}{\\partial S} - rV = 0 \\end{aligned}',
    theorem: "Black–Scholes Formula",
    detail:
      '几何布朗运动下的连续对冲将随机项消去，价格过程被变换为确定性的偏微分方程；时间反向、波动率 σ 与热传导方程互为同构。曲面 V(S, t) 的每一道等值线，都是风险中性测度下的期望。',
    tags: ['STOCHASTIC CALCULUS', 'ITÔ LEMMA', 'PARABOLIC PDE', 'RISK-NEUTRAL'],
    motif: 'stochastic',
  },
  {
    id: 'ito',
    code: 'EX_04',
    title: 'ITÔ',
    formula:
      '\\begin{aligned} dX_t &= \\mu_t\\,dt + \\sigma_t\\,dW_t \\\\ df(t,X_t) &= \\Big(\\partial_t f + \\mu_t\\,\\partial_x f + \\tfrac{1}{2}\\sigma_t^{2}\\,\\partial_{xx} f\\Big)dt \\\\ &\\quad + \\sigma_t\\,\\partial_x f\\,dW_t \\end{aligned}',
    theorem: "Itô's Formula",
    detail:
      '布朗运动路径无限粗糙、二次变差非零，普通链式法则因此多出一项二阶修正。伊藤公式把漂移、扩散与 Hessian 校正合并为同一条随机积分恒等式，成为随机分析的基本法则。',
    tags: ['STOCHASTIC CALCULUS', 'QUADRATIC VARIATION', 'BROWNIAN MOTION', 'ITÔ INTEGRAL'],
    motif: 'ito',
  },
  {
    id: 'transformer',
    code: 'EX_05',
    title: 'TRANSFORMER',
    formula:
      '\\begin{aligned} &\\operatorname{Attention}(Q,K,V) \\\\ &\\quad = \\operatorname{softmax}\\!\\left(\\frac{QK^{\\top}}{\\sqrt{d_k}}\\right)V \\end{aligned}',
    theorem: "Scaled Dot-Product Attention",
    detail:
      '查询与键的内积在缩放后的维度中度量相似度，softmax 将其映射为概率单纯形上的凸组合权重，进而重排值向量。多头投影把序列铺展为可微的几何流形：意义不被预先定义，而由向量之间的角度与距离显现。',
    tags: ['ATTENTION', 'SOFTMAX', 'SIMPLICIAL GEOMETRY', 'HIGH-DIMENSIONAL'],
    motif: 'attention',
  },
];
