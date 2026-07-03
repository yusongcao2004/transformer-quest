import { useState } from 'react';
import { levels } from '../data/levels';
import { positionExamples } from '../data/scenarios';
import { useProgressStore } from '../store/progressStore';
import { useI18n } from '../lib/i18n';
import { LevelChrome } from '../components/LevelChrome';
import { TokenChip } from '../components/TokenChip';

export function Level2PositionSignal({ onBack }: { onBack: () => void }) {
  const [enabled, setEnabled] = useState(false);
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const { t } = useI18n();
  const level = levels[2];
  const done = () => {
    if (enabled) completeLevel(2, 3);
  };
  return (
    <LevelChrome
      level={level}
      onBack={onBack}
      deepDive={<p>{t('Sinusoidal positional encoding generates a distinct waveform signal for each position. Real models may also use learned position embeddings or schemes like RoPE; the shared goal is to inject order information into the token representations.', 'Sinusoidal positional encoding 会为不同位置生成不同波形信号。真实模型也可能使用 learned position embeddings 或 RoPE 等方案；共同目标都是把顺序信息注入 token 表示。')}</p>}
    >
      <section className="panel p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">{t('Same tokens, different order', '同样的 token，不同的顺序')}</h2>
          <button className="btn" onClick={() => setEnabled(!enabled)}>{enabled ? t('Turn off Position Signal', '关闭 Position Signal') : t('Turn on Position Signal', '打开 Position Signal')}</button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-5">
          {[positionExamples.a, positionExamples.b].map((sentence, row) => (
            <div key={sentence.join(' ')} className="rounded-lg border border-white/10 bg-white/5 p-5">
              <div className="mb-4 text-sm text-slate-300">{t('Sentence', '句子')} {row + 1}</div>
              <div className="flex gap-3">{sentence.map((token, index) => <TokenChip key={`${token}-${index}`} label={enabled ? `${token} · pos ${index}` : token} active={enabled} />)}</div>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-md bg-white/5 p-4 text-slate-200">{enabled ? t('Now every token carries a position code, so the model can tell whether dog or man comes first.', '现在每个 token 都带有位置密码，模型能区分 dog 在前还是 man 在前。') : t('With positions off, these two sentences look like mere rearrangements of the same tokens — the order difference barely shows.', '关闭位置后，这两句话只像同一组 token 的排列，顺序差异不明显。')}</div>
        <button className="btn mt-4" disabled={!enabled} onClick={done}>{t("I've turned on the position code", '我已打开位置密码')}</button>
      </section>
    </LevelChrome>
  );
}
