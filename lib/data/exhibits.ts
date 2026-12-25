import type { ExhibitId } from '@/lib/state/abyssStore';

export interface Exhibit {
  id: ExhibitId;
  code: string;
  title: string;
  subtitle: string;
  formula: string;
  summary: string;
  tags: string[];
}

export const exhibits: Exhibit[] = [
  {
    id: 'euler',
    code: 'EX_01',
    title: 'EULER',
    subtitle: '欧拉恒等式 · 复平面上的单位旋转',
    formula: 'e^(iπ) + 1 = 0',
    summary:
      '五个基本常数在复平面原点处坍缩为单一等式。乘以 e^(iθ) 即绕原点旋转 θ 弧度：指数增长、圆周运动与相位周期，在此只是同一种结构的不同投影。',
    tags: ['COMPLEX PLANE', 'UNIT ROTATION', 'PHASE', 'INVARIANT'],
  },
  {
    id: 'logistic-mandelbrot',
    code: 'EX_02',
    title: 'LOGISTIC ↔ MANDELBROT',
    subtitle: '倍周期分岔与分形同构',
    formula: 'x_{n+1} = r·x_n·(1 − x_n)\nc = (r/2)·(1 − r/2)',
    summary:
      '一维迭代映射 x ↦ r·x(1 − x) 在参数 r ∈ [2, 4] 上经历 1 → 2 → 4 → 8 的倍周期分岔，最终坠入混沌。经共轭映射 c = (r/2)(1 − r/2)，同一族轨道被折叠进复二次映射 z ↦ z² + c 的实轴：分岔树是曼德博集的垂直切片，每一处球泡都对应一条周期轨道。',
    tags: ['BIFURCATION', 'PERIOD DOUBLING', 'FEIGENBAUM', 'SELF-SIMILARITY'],
  },
  {
    id: 'bsm',
    code: 'EX_03',
    title: 'BSM',
    subtitle: 'Black–Scholes–Merton 方程 · 随机微积分与热传导',
    formula: '∂V/∂t + ½σ²S²·∂²V/∂S² + rS·∂V/∂S − rV = 0',
    summary:
      '几何布朗运动下的连续对冲将随机项消去，价格过程被变换为确定性的偏微分方程；时间反向、波动率 σ 与热传导方程互为同构。曲面 V(S, t) 的每一道等值线，都是风险中性测度下的期望。',
    tags: ['STOCHASTIC CALCULUS', 'ITO LEMMA', 'PARABOLIC PDE', 'RISK-NEUTRAL'],
  },
  {
    id: 'apt',
    code: 'EX_04',
    title: 'APT',
    subtitle: '套利定价理论 · 多因子线性子空间',
    formula: 'E[R_i] = r_f + Σ β_{i,k}·λ_k + ε_i',
    summary:
      '在无套利条件下，资产期望收益落于因子载荷张成的线性子空间之内：因子暴露 β 定义坐标，风险溢价 λ 定义基向量，特质残差 ε 与公共因子正交。定价由此化为高维几何中的投影。',
    tags: ['NO-ARBITRAGE', 'FACTOR MODEL', 'ORTHOGONALITY', 'LINEAR SPACE'],
  },
  {
    id: 'transformer',
    code: 'EX_05',
    title: 'TRANSFORMER',
    subtitle: '高维注意力流形 · 信号几何',
    formula: 'Attention(Q, K, V) = softmax(QKᵀ / √d_k)·V',
    summary:
      '查询与键的内积在缩放后的维度中度量相似度，softmax 将其映射为概率单纯形上的凸组合权重，进而重排值向量。多头投影把序列铺展为可微的几何流形：意义不被预先定义，而由向量之间的角度与距离显现。',
    tags: ['ATTENTION', 'SOFTMAX', 'SIMPLICIAL GEOMETRY', 'HIGH-DIMENSIONAL'],
  },
];
