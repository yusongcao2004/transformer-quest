import type { LevelMeta } from '../types';

export const levels: LevelMeta[] = [
  {
    id: 0,
    route: 'tokens',
    title: { en: 'Tokens', zh: '切分 token' },
    subtitle: { en: 'Split a sentence into the pieces a model reads.', zh: '把句子切成模型读得懂的小块。' },
    intro: [
      {
        en: 'A model never sees a sentence as one string. It first cuts the text into tokens: whole words, punctuation marks, or pieces of longer words.',
        zh: '模型从来不会把一句话当作一整串文字来读。它先把文本切成 token：可能是整个单词、标点，或者长单词的一部分。'
      }
    ]
  },
  {
    id: 1,
    route: 'embeddings',
    title: { en: 'Embeddings', zh: '词向量' },
    subtitle: { en: 'Every token becomes a list of numbers.', zh: '每个 token 都变成一串数字。' },
    intro: [
      {
        en: 'The model cannot compute with the word “opens”. It looks the token up in a table and gets a vector. In this course every vector has five numbers.',
        zh: '模型没法直接拿 “opens” 这个词做计算。它会去一张表里查这个 token，得到一个向量。本课程里每个向量都有 5 个数。'
      },
      {
        en: 'Words that are used in similar ways end up with vectors that point in similar directions.',
        zh: '用法相近的词，向量的方向也会相近。'
      }
    ]
  },
  {
    id: 2,
    route: 'position',
    title: { en: 'Position', zh: '位置编码' },
    subtitle: { en: 'Tell the model which word came first.', zh: '让模型知道谁在前、谁在后。' },
    intro: [
      {
        en: 'Attention compares every token with every other token, but nothing in that comparison says where a token sits. Without extra help, “dog bites man” and “man bites dog” look the same.',
        zh: '注意力会把每个 token 和其他所有 token 比较，但这种比较本身不包含位置。不加处理的话，“dog bites man” 和 “man bites dog” 看起来是一样的。'
      },
      {
        en: 'The fix is to add a small position vector to each token vector before anything else happens.',
        zh: '解决办法是：在一切计算之前，给每个 token 的向量加上一个小的位置向量。'
      }
    ]
  },
  {
    id: 3,
    route: 'query-key-value',
    title: { en: 'Query, Key, Value', zh: 'Query、Key 与 Value' },
    subtitle: { en: 'Score how well one token’s question matches another token’s answer.', zh: '算出一个 token 的“问题”和另一个 token 的“答案”有多匹配。' },
    intro: [
      {
        en: 'Each token is multiplied by three weight matrices. The query says what the token is looking for, the key says what it offers, and the value is what it hands over if chosen.',
        zh: '每个 token 都要分别乘上三个权重矩阵。Query 表示它在找什么，Key 表示它能提供什么，Value 是它被选中后真正交出去的内容。'
      },
      {
        en: 'How well a query matches a key is just their dot product: multiply the numbers pairwise and add them up.',
        zh: 'Query 和 Key 的匹配程度就是它们的点积：对应位置的数两两相乘，再全部加起来。'
      }
    ]
  },
  {
    id: 4,
    route: 'self-attention',
    title: { en: 'Self-attention', zh: '自注意力' },
    subtitle: { en: 'Turn scores into weights and mix the values.', zh: '把分数变成权重，再按权重混合 Value。' },
    intro: [
      {
        en: 'Scores are divided by √d and passed through softmax, which turns them into positive weights that add up to 1. The token’s new vector is the weighted sum of all the values.',
        zh: '分数先除以 √d，再经过 softmax，变成加起来等于 1 的正数权重。这个 token 的新向量，就是所有 Value 按这些权重加起来的结果。'
      }
    ]
  },
  {
    id: 5,
    route: 'block',
    title: { en: 'The Transformer block', zh: 'Transformer 块' },
    subtitle: { en: 'Residual paths, normalization and the feed-forward layer.', zh: '残差连接、归一化和前馈层。' },
    intro: [
      {
        en: 'Attention is only the first half of a block. Its output is added back onto the input (the residual path), normalized, passed through a small feed-forward network one token at a time, then added and normalized again.',
        zh: '注意力只是一个块的前半部分。它的输出会加回原来的输入（残差连接），然后做归一化，再逐个 token 送进一个小的前馈网络，最后再相加、再归一化一次。'
      }
    ]
  },
  {
    id: 6,
    route: 'causal-mask',
    title: { en: 'The causal mask', zh: '因果遮罩' },
    subtitle: { en: 'Stop each position from reading ahead.', zh: '不让任何位置提前看到后面的词。' },
    intro: [
      {
        en: 'During training the model sees the whole sentence at once and learns to predict each next word. If position 3 could attend to position 4, it would simply read the answer.',
        zh: '训练时模型一次看到整句话，要学会预测每个位置的下一个词。如果第 3 个位置能关注到第 4 个位置，它就直接看到答案了。'
      },
      {
        en: 'The causal mask sets those future scores to −∞ before softmax, so their weights become exactly 0.',
        zh: '因果遮罩会在 softmax 之前把这些“未来”的分数设成 −∞，这样它们的权重就正好是 0。'
      }
    ]
  },
  {
    id: 7,
    route: 'next-token',
    title: { en: 'The next token', zh: '预测下一个词' },
    subtitle: { en: 'Run the whole model and read off a prediction.', zh: '把整个模型跑一遍，得到预测结果。' },
    intro: [
      {
        en: 'The vector at the last position is multiplied by an output matrix to get one score (a logit) per candidate word. Softmax turns the logits into probabilities.',
        zh: '最后一个位置的向量会乘上一个输出矩阵，给每个候选词算出一个分数（logit）。softmax 再把这些 logit 变成概率。'
      }
    ]
  }
];
