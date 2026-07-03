import { useState } from 'react';
import { levels } from '../data/levels';
import { embeddingTokens } from '../data/scenarios';
import { useProgressStore } from '../store/progressStore';
import { LevelChrome } from '../components/LevelChrome';
import { TokenChip } from '../components/TokenChip';
import { dot } from '../lib/transformerMath';
import { useI18n } from '../lib/i18n';
import type { Localized } from '../types';

function cosine(a: number[], b: number[]) {
  const norm = (v: number[]) => Math.sqrt(dot(v, v));
  return dot(a, b) / (norm(a) * norm(b));
}

export function Level1EmbeddingForge({ onBack }: { onBack: () => void }) {
  const { tl } = useI18n();
  const [first, setFirst] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Localized>({
    en: 'Pick two tokens whose meanings are close.',
    zh: '选择两个语义接近的 token。'
  });
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const level = levels[1];
  const choose = (id: string) => {
    if (!first) return setFirst(id);
    const a = embeddingTokens.find((item) => item.id === first)!;
    const b = embeddingTokens.find((item) => item.id === id)!;
    const sim = cosine(a.vector, b.vector);
    if (sim > 0.98 && first !== id) {
      completeLevel(1, 3);
      setFeedback({
        en: `${a.text} and ${b.text} sit close together as vectors: the model works with vector representations, not text labels.`,
        zh: `${a.text} 与 ${b.text} 的向量距离很近：模型处理的是向量表示，不是文字标签。`
      });
    } else {
      setFeedback({
        en: "These two tokens aren't close enough in this simplified embedding space. Try pairing animal with animal, fruit with fruit.",
        zh: '这两个 token 在简化 embedding 空间里不够接近。试试动物配动物，水果配水果。'
      });
    }
    setFirst(null);
  };
  return (
    <LevelChrome level={level} onBack={onBack}>
      <section className="panel grid gap-6 p-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="text-xl font-bold text-white">Embedding Machine</h2>
          <div className="mt-4 grid gap-3">{embeddingTokens.map((token) => <TokenChip key={token.id} label={token.text} active={first === token.id} onClick={() => choose(token.id)} />)}</div>
          <div className="mt-4 rounded-md bg-white/5 p-3 text-sm text-slate-200">{tl(feedback)}</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {embeddingTokens.map((token) => (
            <div key={token.id} className="rounded-md border border-white/10 bg-white/5 p-4">
              <div className="text-lg font-bold text-white">{token.text}</div>
              <div className="mt-2 font-mono text-sm text-cyanline">[{token.vector.map((n) => n.toFixed(2)).join(', ')}]</div>
              <div className="mt-3 h-16 rounded bg-ink p-2">
                <div className="h-full rounded bg-cyanline/30" style={{ width: `${token.vector[0] * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </LevelChrome>
  );
}
