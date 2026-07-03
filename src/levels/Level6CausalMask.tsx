import { useMemo, useState } from 'react';
import { levels } from '../data/levels';
import { attentionScenario } from '../data/scenarios';
import { computeAttention } from '../lib/transformerMath';
import { useProgressStore } from '../store/progressStore';
import { LevelChrome } from '../components/LevelChrome';
import { AttentionHeatmap } from '../components/AttentionHeatmap';
import { useI18n } from '../lib/i18n';

export function Level6CausalMask({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  const [mask, setMask] = useState(false);
  const [leak, setLeak] = useState(false);
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const level = levels[6];
  const result = useMemo(() => computeAttention(attentionScenario.queries, attentionScenario.keys, attentionScenario.values, { causal: mask }), [mask]);
  return (
    <LevelChrome level={level} onBack={onBack}>
      <section className="panel grid lg:grid-cols-[0.9fr_1.1fr] gap-6 p-6">
        <div>
          <h2 className="text-xl font-bold text-white">The robot opens the ...</h2>
          <p className="mt-3 text-slate-300">{t('When predicting the next token, the current position must not see the future answer.', '预测下一个 token 时，当前位置不能看见未来答案。')}</p>
          <div className="mt-5 flex gap-3">
            <button className="btn-secondary" onClick={() => setLeak(true)}>{t('Try connecting to the future answer', '尝试连接未来答案')}</button>
            <button className="btn" onClick={() => { setMask(true); setLeak(false); }}>{t('Place the Causal Mask', '放置 Causal Mask')}</button>
          </div>
          <div className={`mt-5 rounded-md p-4 text-sm ${leak ? 'bg-rose-500/20 text-rose-100' : 'bg-white/5 text-slate-200'}`}>
            {leak ? t('Data leakage: the model peeked at the answer! The future region in the upper-right must be masked.', 'Data leakage: 模型偷看了答案！右上角未来区域必须屏蔽。') : mask ? t('Future connections are masked — now predict "door" using only the past.', '未来连接已被屏蔽，可以用历史信息预测 door。') : t('The current matrix still lets future tokens be attended to.', '当前矩阵还允许未来 token 被关注。')}
          </div>
          <button className="btn mt-4" disabled={!mask} onClick={() => completeLevel(6, 3)}>{t('Confirm the mask and clear the level', '确认遮罩并通关')}</button>
        </div>
        <AttentionHeatmap tokens={attentionScenario.tokens} weights={result.weights} masked={mask} />
      </section>
    </LevelChrome>
  );
}
