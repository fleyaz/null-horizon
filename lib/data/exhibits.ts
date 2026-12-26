import type { ExhibitId } from '@/lib/state/abyssStore';

export type ExhibitMotif =
  | 'euler'
  | 'bifurcation'
  | 'stochastic'
  | 'factors'
  | 'attention';

export interface Exhibit {
  id: ExhibitId;
  code: string;
  title: string;
  formula: string; // KaTeX LaTeX source
  oracle: string; // short aphorism, <= 15 characters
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
    oracle: '增长只是旋转的投影',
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
    oracle: '秩序在分岔尽头坠入混沌',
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
    oracle: '随机在对冲中归于确定',
    detail:
      '几何布朗运动下的连续对冲将随机项消去，价格过程被变换为确定性的偏微分方程；时间反向、波动率 σ 与热传导方程互为同构。曲面 V(S, t) 的每一道等值线，都是风险中性测度下的期望。',
    tags: ['STOCHASTIC CALCULUS', 'ITO LEMMA', 'PARABOLIC PDE', 'RISK-NEUTRAL'],
    motif: 'stochastic',
  },
  {
    id: 'apt',
    code: 'EX_04',
    title: 'APT',
    formula:
      '\\mathbb{E}[R_i] = r_f + \\sum_k \\beta_{i,k}\\lambda_k + \\varepsilon_i',
    oracle: '无套利，即几何投影',
    detail:
      '在无套利条件下，资产期望收益落于因子载荷张成的线性子空间之内：因子暴露 β 定义坐标，风险溢价 λ 定义基向量，特质残差 ε 与公共因子正交。定价由此化为高维几何中的投影。',
    tags: ['NO-ARBITRAGE', 'FACTOR MODEL', 'ORTHOGONALITY', 'LINEAR SPACE'],
    motif: 'factors',
  },
  {
    id: 'transformer',
    code: 'EX_05',
    title: 'TRANSFORMER',
    formula:
      '\\begin{aligned} &\\operatorname{Attention}(Q,K,V) \\\\ &\\quad = \\operatorname{softmax}\\!\\left(\\frac{QK^{\\top}}{\\sqrt{d_k}}\\right)V \\end{aligned}',
    oracle: '意义藏在向量夹角之间',
    detail:
      '查询与键的内积在缩放后的维度中度量相似度，softmax 将其映射为概率单纯形上的凸组合权重，进而重排值向量。多头投影把序列铺展为可微的几何流形：意义不被预先定义，而由向量之间的角度与距离显现。',
    tags: ['ATTENTION', 'SOFTMAX', 'SIMPLICIAL GEOMETRY', 'HIGH-DIMENSIONAL'],
    motif: 'attention',
  },
];
