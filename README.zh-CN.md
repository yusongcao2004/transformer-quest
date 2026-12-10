# Transformer Quest

[English](README.md) · 简体中文 · [Deutsch](README.de.md)

一门交互式课程，一步一步拆开一个小型 decoder-only Transformer。页面上的每个数字都由同一个小模型在浏览器里算出来，每一课都可以改动某样东西，然后看接下来会发生什么。

**打开：** https://yusongcao2004.github.io/transformer-quest/ （默认英文，可切换到中文；在链接后加 `?lang=zh` 直接以中文打开）

我做这个，是因为能亲手拨弄这些数字之后，我对 attention 的理解比只读公式时好得多。

## 课程

| # | 课 | 你要做的事 |
|---|--------|-------------|
| 0 | Token | 用正确的片段重新拼出 “The robot opens the door.” |
| 1 | Embedding | 找出向量指向同一方向的词对 |
| 2 | 位置 | 加上位置向量，看两个相同的词如何变成不同的输入 |
| 3 | Query、Key、Value | 读一个 query 和四个 key，选出点积最大的那个 |
| 4 | Self-attention | 手动设定 query，直到 softmax 把大部分权重放到动词上 |
| 5 | Transformer block | 把 attention、残差相加、layer norm 和前馈层按顺序排好 |
| 6 | 因果掩码 | 逐格遮住 attention 矩阵的上三角 |
| 7 | 下一个 token | 换掉动词，跟着整个前向传播走到新的预测 |

各课可以按任意顺序打开，也可以直接链接，例如 `#/lesson/4`。

## 模型

一个 block，一个 attention head，五个维度，词表九个词。权重在 [`src/lib/model.ts`](src/lib/model.ts) 里手工设定，让各个维度都有能读懂的名字（open、eat、walk、article、agent）。用这些权重，“The robot opens the” → door（98%），“eats” → banana（93%），“walks” → dog（97%）。

简化了什么（每页上也都写明了）：

- 没有任何训练，真实的 embedding 也没有可以命名的维度
- 位置编码用的是原论文里的正弦编码，乘以 0.1
- block 用的是原始的 post-norm 顺序；现在大多数模型用 pre-norm
- 只有一个 head 而不是多个，只有三个候选词而不是完整词表

## 本地运行

```bash
npm install
npm run dev      # http://127.0.0.1:5173/transformer-quest/
npm test         # model, math, routing and copy tests
npm run build
```

## 技术栈

React 18、TypeScript、Vite、Tailwind CSS、Zustand（进度和语言，保存在浏览器里）、Vitest。字体已打包：Inter、Newsreader 和 JetBrains Mono。没有服务器，也没有 API 调用。

## 参考

Vaswani et al., [Attention Is All You Need](https://arxiv.org/abs/1706.03762), 2017.

## 许可

MIT，见 [LICENSE](LICENSE)。
