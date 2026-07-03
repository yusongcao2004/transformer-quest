import type { Localized, LevelMeta, ModuleKey } from '../types';

export const moduleLabels: Record<ModuleKey, Localized> = {
  tokens: { en: 'Tokens', zh: 'Token' },
  embedding: { en: 'Embedding', zh: '向量表示' },
  position: { en: 'Position', zh: '位置密码' },
  qkv: { en: 'Q / K / V', zh: '查询/键/值' },
  attention: { en: 'Self-Attention', zh: '自注意力' },
  residualNorm: { en: 'Residual + Norm + FFN', zh: '残差 + 归一化 + FFN' },
  causalMask: { en: 'Causal Mask', zh: '因果遮罩' },
  nextToken: { en: 'Next Token', zh: '下一个 Token' },
  fullTransformer: { en: 'Full Transformer', zh: '完整前向传播' }
};

export const levels: LevelMeta[] = [
  {
    id: 0,
    route: 'token-assembly',
    title: { en: 'Token Assembly', zh: '句子拆解工厂' },
    subtitle: {
      en: 'Split a sentence into pieces the model can actually take in.',
      zh: '把句子拆成模型能接收的数据块。'
    },
    module: 'tokens',
    xp: 80,
    intro: [
      {
        en: 'A model never swallows a whole sentence. What it sees first are tokens: words, punctuation, or subword fragments.',
        zh: '模型不会直接吞下一整句话。它先看到的是 token：词、标点，或被拆开的子词片段。'
      },
      {
        en: 'Pick the correct tokens and send them into the Transformer core.',
        zh: '选择正确 token，让它们流入 Transformer 核心。'
      }
    ]
  },
  {
    id: 1,
    route: 'embedding-forge',
    title: { en: 'Embedding Forge', zh: '向量锻造台' },
    subtitle: {
      en: 'Turn tokens into vectors you can compute with.',
      zh: '把 token 转换成可计算的向量。'
    },
    module: 'embedding',
    xp: 100,
    intro: [
      {
        en: 'Tokens are just symbols — what a Transformer actually computes with are vectors.',
        zh: 'Token 只是符号，Transformer 真正计算的是向量。'
      },
      {
        en: 'Tokens with similar meanings tend to land in nearby regions of the vector space.',
        zh: '相近含义的 token 往往会被放到更接近的向量区域。'
      }
    ]
  },
  {
    id: 2,
    route: 'position-signal',
    title: { en: 'Position Signal', zh: '位置密码' },
    subtitle: {
      en: 'Give identical tokens a sense of order.',
      zh: '给相同 token 加上顺序信息。'
    },
    module: 'position',
    xp: 100,
    intro: [
      {
        en: 'Self-attention is naturally a set operation — it has no built-in idea of who comes first.',
        zh: 'Self-Attention 天然更像一个集合操作，不自动知道谁在前谁在后。'
      },
      {
        en: 'With the position signal switched on, identical tokens carry distinct position tags.',
        zh: '打开位置密码后，相同 token 会携带不同位置标记。'
      }
    ]
  },
  {
    id: 3,
    route: 'qkv-arena',
    title: { en: 'Q / K / V Matching Arena', zh: 'Q / K / V Matching Arena' },
    subtitle: {
      en: 'Ask with a Query, match with a Key, fetch with a Value.',
      zh: '用 Query 找问题，用 Key 匹配，用 Value 取回内容。'
    },
    module: 'qkv',
    xp: 120,
    intro: [
      {
        en: 'A Query is what the current token wants to know. A Key is what another token can be matched on. A Value is what actually flows back once attention locks on.',
        zh: 'Query / Q 表示当前 token 想找什么信息。Key / K 表示其他 token 能匹配什么问题。Value / V 是被关注后真正传回来的内容。'
      }
    ]
  },
  {
    id: 4,
    route: 'attention-lab',
    title: { en: 'Self-Attention Lab', zh: '注意力实验室' },
    subtitle: {
      en: 'Compute real scores, softmax weights, and the weighted sum.',
      zh: '真实计算 score、softmax 权重和加权汇总。'
    },
    module: 'attention',
    xp: 140,
    intro: [
      {
        en: 'Attention scores come from how well a Query matches a Key. Softmax turns scores into weights, and Values are summed by those weights.',
        zh: 'Attention score 来自 Query 与 Key 的匹配程度。Softmax 把分数变成权重，Value 再按权重汇总。'
      }
    ]
  },
  {
    id: 5,
    route: 'block-workshop',
    title: { en: 'Residual + Norm + FFN Workshop', zh: 'Residual + Norm + FFN Workshop' },
    subtitle: {
      en: 'Repair the information circuit of a Transformer block.',
      zh: '修复 Transformer Block 的信息电路。'
    },
    module: 'residualNorm',
    xp: 130,
    intro: [
      {
        en: 'Attention lets tokens exchange context; the FFN keeps processing each token on its own.',
        zh: 'Attention 负责 token 之间交换上下文，FFN 负责每个 token 内部继续加工。'
      },
      {
        en: 'The residual connection preserves the original signal path, and layer normalization keeps the scale of the numbers stable.',
        zh: 'Residual Connection 保留原信息路径，Layer Normalization 稳定数值尺度。'
      }
    ]
  },
  {
    id: 6,
    route: 'causal-mask',
    title: { en: 'Causal Mask Escape Room', zh: '禁止偷看未来' },
    subtitle: {
      en: 'Make a decoder-only model see only the past.',
      zh: '让 decoder-only 模型只能看见前文。'
    },
    module: 'causalMask',
    xp: 130,
    intro: [
      {
        en: 'A GPT-style model must not see the future answer while learning to predict the next token.',
        zh: 'GPT 类模型训练预测下一个 token 时，不能看见未来答案。'
      },
      {
        en: 'The triangular causal mask blanks out the future region of the attention matrix.',
        zh: '三角形 Causal Mask 会屏蔽 attention matrix 的未来区域。'
      }
    ]
  },
  {
    id: 7,
    route: 'next-token',
    title: { en: 'Next Token Prediction', zh: '让模型开口' },
    subtitle: {
      en: 'Assemble a complete low-dimensional forward pass.',
      zh: '组装完整低维 forward pass。'
    },
    module: 'nextToken',
    xp: 170,
    intro: [
      {
        en: 'The next-token probability is not a canned animation. Here a low-dimensional hidden representation, output projection, logits and softmax form a computation chain you can trace end to end.',
        zh: '下一 token 概率不是随便动画出来的。这里用低维 hidden representation、output projection、logits 和 softmax 组成可追踪计算链条。'
      }
    ]
  }
];
