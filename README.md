# Transformer Quest

English · [简体中文](README.zh-CN.md) · [Deutsch](README.de.md)

An interactive course that takes a small decoder-only Transformer apart one step at a time. Every number on the page is computed in the browser by the same tiny model, and every lesson lets you change something and watch what follows.

**Open it:** https://yusongcao2004.github.io/transformer-quest/ (English by default, with a 中文 switch; add `?lang=zh` to a link to open it in Chinese)

I built this because I understood attention far better once I could poke at the numbers than when I only read the equations.

## The lessons

| # | Lesson | What you do |
|---|--------|-------------|
| 0 | Tokens | Rebuild “The robot opens the door.” from the right pieces |
| 1 | Embeddings | Find word pairs whose vectors point the same way |
| 2 | Position | Add position vectors and watch two identical words become different inputs |
| 3 | Query, Key, Value | Read a query and four keys and pick the best dot product |
| 4 | Self-attention | Set a query by hand until softmax puts most of the weight on the verb |
| 5 | The Transformer block | Put attention, residual adds, layer norm and the feed-forward layer in order |
| 6 | The causal mask | Block the upper triangle of the attention matrix cell by cell |
| 7 | The next token | Change the verb and follow the whole forward pass to a new prediction |

Lessons can be opened in any order and linked directly, e.g. `#/lesson/4`.

## The model

One block, one attention head, five dimensions, a nine-word vocabulary. The weights are set by hand in [`src/lib/model.ts`](src/lib/model.ts) so that the dimensions have readable names (open, eat, walk, article, agent). With them, “The robot opens the” → door (98%), “eats” → banana (93%), “walks” → dog (97%).

What is simplified, and said so on each page:

- nothing is trained, and real embeddings have no nameable dimensions
- position encoding is the sinusoidal one from the original paper, scaled by 0.1
- the block uses the original post-norm order; most current models use pre-norm
- one head instead of many, and three candidate words instead of a full vocabulary

## Running it locally

```bash
npm install
npm run dev      # http://127.0.0.1:5173/transformer-quest/
npm test         # model, math, routing and copy tests
npm run build
```

## Built with

React 18, TypeScript, Vite, Tailwind CSS, Zustand (progress and language, stored in the browser), Vitest. Fonts are bundled: Inter, Newsreader and JetBrains Mono. No server and no API calls.

## Reference

Vaswani et al., [Attention Is All You Need](https://arxiv.org/abs/1706.03762), 2017.

## License

MIT, see [LICENSE](LICENSE).
