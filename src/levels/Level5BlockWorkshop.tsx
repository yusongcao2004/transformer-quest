import { useState } from 'react';
import { levels } from '../data/levels';
import { useProgressStore } from '../store/progressStore';
import { LevelChrome } from '../components/LevelChrome';
import { useI18n } from '../lib/i18n';
import type { Localized } from '../types';

const moduleLabels: Record<string, Localized> = {
  'attention-output': { en: 'Attention output', zh: 'Attention 输出' },
  'residual-shortcut': { en: 'Residual shortcut', zh: 'Residual shortcut' },
  'layer-norm': { en: 'Layer Normalization', zh: 'Layer Normalization' },
  ffn: { en: 'Feed Forward Network', zh: 'Feed Forward Network' },
  'second-residual-norm': { en: 'Second Residual + Norm', zh: '第二次 Residual + Norm' }
};
const correctPath = ['attention-output', 'residual-shortcut', 'layer-norm', 'ffn', 'second-residual-norm'];
const options = ['ffn', 'layer-norm', 'residual-shortcut', 'attention-output', 'second-residual-norm'];

export function Level5BlockWorkshop({ onBack }: { onBack: () => void }) {
  const { t, tl } = useI18n();
  const [path, setPath] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<Localized>({
    en: 'Repair the Transformer Block circuit in the right order.',
    zh: '按顺序修复 Transformer Block 电路。'
  });
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const level = levels[5];
  const add = (item: string) => {
    const next = [...path, item];
    setPath(next);
    const expected = correctPath[next.length - 1];
    if (item !== expected) {
      setFeedback(
        item === 'ffn' && next.length < 4
          ? {
              en: 'The FFN cannot replace the stabilizing path after Attention; keep the original information first and normalize it.',
              zh: 'FFN 不能替代 Attention 后的稳定路径；先保留原信息并归一化。'
            }
          : {
              en: `This slot should connect to ${moduleLabels[expected].en}.`,
              zh: `这里应连接 ${moduleLabels[expected].zh}。`
            }
      );
    } else {
      setFeedback({ en: 'Connected correctly — keep repairing the next segment.', zh: '连接正确，继续修复下一段。' });
    }
  };
  const finish = () => {
    if (path.join('|') === correctPath.join('|')) {
      completeLevel(5, 3);
      setFeedback({
        en: 'Block repaired: Attention exchanges information, the FFN processes representations, and Residual plus Norm keep the information flow stable.',
        zh: 'Block 已修复：Attention 交换信息，FFN 加工表示，Residual 和 Norm 稳定信息流。'
      });
    } else
      setFeedback({
        en: 'The circuit order is still unstable. Repair it as Attention → Residual → Norm → FFN → Residual + Norm.',
        zh: '电路顺序还不稳定。请按照 Attention → Residual → Norm → FFN → Residual + Norm 修复。'
      });
  };
  return (
    <LevelChrome
      level={level}
      onBack={onBack}
      deepDive={
        <p>
          {t(
            'This level uses a simplified Transformer Block for teaching. The placement of Layer Normalization can differ between the original Transformer and modern decoder-only LLMs — for example Post-Norm versus Pre-Norm — but Attention, the FFN, Residual connections, and Normalization together form the core information-processing path.',
            '本关采用教学用简化 Transformer Block 结构。原始 Transformer 与不同现代 Decoder-only LLM 中，Layer Normalization 的放置方式可能不同，例如 Post-Norm 与 Pre-Norm；但 Attention、FFN、Residual 和 Normalization 共同构成核心信息处理路径。'
          )}
        </p>
      }
    >
      <section className="panel grid gap-6 p-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="text-xl font-bold text-white">{t('Available modules', '可连接模块')}</h2>
          <div className="mt-4 grid gap-3">{options.map((item) => <button key={item} className="btn-secondary text-left" onClick={() => add(item)}>{tl(moduleLabels[item])}</button>)}</div>
          <button className="btn mt-5" onClick={finish}>{t('Check circuit', '检查电路')}</button>
          <button className="btn-secondary ml-3 mt-5" onClick={() => setPath([])}>{t('Reset', '重置')}</button>
          <div className="mt-4 rounded-md bg-white/5 p-4 text-sm text-slate-200">{tl(feedback)}</div>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('Transformer Block circuit', 'Transformer Block 电路')}</h2>
          <div className="mt-5 grid gap-3">
            {correctPath.map((slot, index) => (
              <div key={slot} className={`rounded-md border p-4 ${path[index] === slot ? 'border-emerald-300 bg-emerald-400/10' : path[index] ? 'border-rose-300 bg-rose-400/10' : 'border-white/10 bg-white/5'}`}>
                <span className="text-sm text-slate-400">Step {index + 1}</span>
                <div className="mt-1 font-semibold text-white">{path[index] ? tl(moduleLabels[path[index]]) : t('Waiting for connection...', '等待连接...')}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </LevelChrome>
  );
}
