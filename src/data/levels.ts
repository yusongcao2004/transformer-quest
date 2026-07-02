import type { LevelMeta, ModuleKey } from '../types';

export const moduleLabels: Record<ModuleKey, { title: string; en: string }> = {
  tokens: { title: 'Token', en: 'Tokens' },
  embedding: { title: '向量表示', en: 'Embedding' },
  position: { title: '位置密码', en: 'Position' },
  qkv: { title: '查询/键/值', en: 'Q / K / V' },
  attention: { title: '自注意力', en: 'Self-Attention' },
  residualNorm: { title: '残差 + 归一化 + FFN', en: 'Residual + Norm + FFN' },
  causalMask: { title: '因果遮罩', en: 'Causal Mask' },
  nextToken: { title: '下一个 Token', en: 'Next Token' },
  fullTransformer: { title: '完整前向传播', en: 'Full Transformer' }
};

export const levels: LevelMeta[] = [
  {
    id: 0,
    route: 'token-assembly',
    title: 'Token Assembly / 句子拆解工厂',
    subtitle: '把句子拆成模型能接收的数据块。',
    module: 'tokens',
    xp: 80,
    intro: ['模型不会直接吞下一整句话。它先看到的是 token：词、标点，或被拆开的子词片段。', '选择正确 token，让它们流入 Transformer 核心。']
  },
  {
    id: 1,
    route: 'embedding-forge',
    title: 'Embedding Forge / 向量锻造台',
    subtitle: '把 token 转换成可计算的向量。',
    module: 'embedding',
    xp: 100,
    intro: ['Token 只是符号，Transformer 真正计算的是向量。', '相近含义的 token 往往会被放到更接近的向量区域。']
  },
  {
    id: 2,
    route: 'position-signal',
    title: 'Position Signal / 位置密码',
    subtitle: '给相同 token 加上顺序信息。',
    module: 'position',
    xp: 100,
    intro: ['Self-Attention 天然更像一个集合操作，不自动知道谁在前谁在后。', '打开位置密码后，相同 token 会携带不同位置标记。']
  },
  {
    id: 3,
    route: 'qkv-arena',
    title: 'Q / K / V Matching Arena',
    subtitle: '用 Query 找问题，用 Key 匹配，用 Value 取回内容。',
    module: 'qkv',
    xp: 120,
    intro: ['Query / Q 表示当前 token 想找什么信息。Key / K 表示其他 token 能匹配什么问题。Value / V 是被关注后真正传回来的内容。']
  },
  {
    id: 4,
    route: 'attention-lab',
    title: 'Self-Attention Lab / 注意力实验室',
    subtitle: '真实计算 score、softmax 权重和加权汇总。',
    module: 'attention',
    xp: 140,
    intro: ['Attention score 来自 Query 与 Key 的匹配程度。Softmax 把分数变成权重，Value 再按权重汇总。']
  },
  {
    id: 6,
    route: 'block-workshop',
    title: 'Residual + Norm + FFN Workshop',
    subtitle: '修复 Transformer Block 的信息电路。',
    module: 'residualNorm',
    xp: 130,
    intro: ['Attention 负责 token 之间交换上下文，FFN 负责每个 token 内部继续加工。', 'Residual Connection 保留原信息路径，Layer Normalization 稳定数值尺度。']
  },
  {
    id: 7,
    route: 'causal-mask',
    title: 'Causal Mask Escape Room / 禁止偷看未来',
    subtitle: '让 decoder-only 模型只能看见前文。',
    module: 'causalMask',
    xp: 130,
    intro: ['GPT 类模型训练预测下一个 token 时，不能看见未来答案。', '三角形 Causal Mask 会屏蔽 attention matrix 的未来区域。']
  },
  {
    id: 8,
    route: 'next-token',
    title: 'Next Token Prediction / 让模型开口',
    subtitle: '组装完整低维 forward pass。',
    module: 'nextToken',
    xp: 170,
    intro: ['下一 token 概率不是随便动画出来的。这里用低维 hidden representation、output projection、logits 和 softmax 组成可追踪计算链条。']
  }
];
