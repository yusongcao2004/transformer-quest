# Transformer Quest

An interactive, browser-based game that walks you through what happens inside a Transformer, one step at a time. Instead of reading about attention, you assemble tokens, forge embeddings, match queries against keys, and watch a low-dimensional forward pass produce a next-token probability.

**Play it:** https://yusongcao2004.github.io/transformer-quest/ — UI in English, with a built-in 中文 toggle.

I built this to understand Transformer internals by making every stage something you can touch and inspect, rather than a diagram in a paper.

## What it covers

Eight playable levels, each isolating one part of the data flow:

- **Token Assembly** — splitting a sentence into tokens
- **Embedding Forge** — turning tokens into vectors
- **Position Signal** — adding positional information
- **Q / K / V Matching** — projecting into queries, keys, and values
- **Self-Attention Lab** — scaled dot-product attention and the attention matrix
- **Residual + Norm + FFN** — the rest of a Transformer block
- **Causal Mask** — why a decoder can't look ahead
- **Next-Token Prediction** — the full low-dimensional forward pass to logits and softmax

The underlying pipeline the game reflects:

```
Tokenization → Embedding + Position → Attention / Block Output
→ Hidden Representation → Output Projection → Logits → Softmax → Next-Token Probability
```

## Quickstart

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm test         # Vitest unit tests
npm run build    # production build to dist/
```

## Built with

- React 18 + TypeScript + Vite
- Tailwind CSS for styling
- Framer Motion for animation
- Zustand + localStorage for state and progress
- SVG/HTML heatmaps for visualisation
- Vitest, covering softmax, scaled dot-product attention, the causal mask, next-token projection, and level-completion logic

## Status and limitations

This is an educational visualisation, not a real language model. The dimensions, layer counts, and weights are deliberately tiny so the whole forward pass fits on screen and stays legible. The core data flow matches a real decoder-only Transformer, but details such as Pre-Norm vs. Post-Norm placement vary across real models and are simplified here.

Planned next: multi-head attention, a sandbox mode, and a learning-summary page.

## License

MIT — see [LICENSE](LICENSE).
