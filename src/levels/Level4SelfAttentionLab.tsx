import { useMemo, useState } from 'react';
import { levels } from '../data/levels';
import { attentionScenario } from '../data/scenarios';
import { computeAttention, softmax, weightedSum } from '../lib/transformerMath';
import { useProgressStore } from '../store/progressStore';
import { LevelChrome } from '../components/LevelChrome';
import { AttentionHeatmap } from '../components/AttentionHeatmap';
import { useI18n } from '../lib/i18n';

export function Level4SelfAttentionLab({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  const [toolScore, setToolScore] = useState(1.4);
  const [showMath, setShowMath] = useState(false);
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const level = levels[4];
  const result = useMemo(() => {
    const base = computeAttention(attentionScenario.queries, attentionScenario.keys, attentionScenario.values);
    const row = [...base.rawScores[1]];
    row[2] = toolScore;
    const weights = [...base.weights];
    weights[1] = softmax(row);
    const outputs = [...base.outputs];
    outputs[1] = weightedSum(weights[1], attentionScenario.values);
    return { ...base, rawScores: base.rawScores.map((r, i) => (i === 1 ? row : r)), weights, outputs };
  }, [toolScore]);
  const pass = result.weights[1][2] > 0.45;
  return (
    <LevelChrome
      level={level}
      onBack={onBack}
      deepDive={<p>{t('Engineering mode: score = QKᵀ / √dₖ, softmax(score) gives the weights, and those weights drive a weighted sum over the Values. The 2D vectors are a teaching simplification — the computation chain is the real thing.', '工程模式：score = QKᵀ / √dₖ，Softmax(score) 得到权重，再用这些权重对 Value 做 weighted sum。这里的二维向量是教学简化，计算链条是真实的。')}</p>}
    >
      <section className="panel grid gap-6 lg:grid-cols-[0.95fr_1.05fr] p-6">
        <div>
          <h2 className="text-xl font-bold text-white">{t('Make "uses" attend to "tools"', '让 uses 关注 tools')}</h2>
          <p className="mt-2 text-sm text-slate-300">{t('Drag the score and watch the softmax weights shift.', '拖动 score，观察 Softmax 权重如何改变。')}</p>
          <input className="mt-5 w-full" type="range" min="-1" max="2.2" step="0.05" value={toolScore} onChange={(event) => setToolScore(Number(event.target.value))} />
          <div className="mt-4 rounded-md bg-white/5 p-4 text-sm text-slate-200">uses → tools score: <span className="font-mono text-cyanline">{toolScore.toFixed(2)}</span></div>
          <button className="btn mt-4" disabled={!pass} onClick={() => completeLevel(4, 3)}>{t('Lock in the right attention', '锁定正确注意力')}</button>
          <button className="btn-secondary ml-3 mt-4" onClick={() => setShowMath(!showMath)}>{t('Toggle engineering mode', '切换工程模式')}</button>
        </div>
        <div className="space-y-4">
          <AttentionHeatmap tokens={attentionScenario.tokens} weights={result.weights} />
          {showMath && (
            <div className="rounded-md bg-ink p-4 font-mono text-xs leading-6 text-cyanline">
              QKᵀ row(uses): [{result.rawScores[1].map((n) => n.toFixed(2)).join(', ')}]<br />
              Softmax row(uses): [{result.weights[1].map((n) => n.toFixed(2)).join(', ')}]<br />
              Weighted Value output: [{result.outputs[1].map((n) => n.toFixed(2)).join(', ')}]
            </div>
          )}
        </div>
      </section>
    </LevelChrome>
  );
}
