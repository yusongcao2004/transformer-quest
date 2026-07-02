import { useState } from 'react';
import { levels } from '../data/levels';
import { tokenAssembly } from '../data/scenarios';
import { useProgressStore } from '../store/progressStore';
import { LevelChrome } from '../components/LevelChrome';
import { TokenChip } from '../components/TokenChip';

export function Level0TokenAssembly({ onBack }: { onBack: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('选择 token，按正确顺序组装句子。');
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const choices = [...tokenAssembly.correct, ...tokenAssembly.decoys];
  const level = levels[0];
  const add = (token: string) => {
    const next = [...selected, token];
    setSelected(next);
    const prefixOk = next.every((item, index) => item === tokenAssembly.correct[index]);
    setFeedback(prefixOk ? '路径正确，继续。' : '这个切分不对：token 不一定等于完整短语或带标点的词。');
  };
  const finish = () => {
    if (selected.join('|') === tokenAssembly.correct.join('|')) {
      completeLevel(0, 3);
      setFeedback('正确！句子已经变成彩色 token 数据块。');
    } else {
      setFeedback('顺序或粒度还不对。试试把 tools 和句号分开。');
    }
  };
  return (
    <LevelChrome level={level} onBack={onBack}>
      <section className="panel grid grid-cols-2 gap-6 p-6">
        <div>
          <h2 className="text-xl font-bold text-white">输入句子</h2>
          <div className="mt-4 rounded-lg bg-ink p-5 text-2xl font-semibold text-white">{tokenAssembly.sentence}</div>
          <p className="mt-4 text-sm text-slate-300">{tokenAssembly.subwordHint}</p>
          <div className="mt-5 flex flex-wrap gap-3">{choices.map((choice) => <TokenChip key={choice} label={choice} onClick={() => add(choice)} />)}</div>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Token 流</h2>
          <div className="mt-4 min-h-32 rounded-lg border border-white/10 bg-white/5 p-4">
            <div className="flex flex-wrap gap-3">{selected.map((token, index) => <TokenChip key={`${token}-${index}`} label={token} active />)}</div>
          </div>
          <div className="mt-4 rounded-md bg-white/5 p-3 text-sm text-slate-200">{feedback}</div>
          <div className="mt-4 flex gap-3">
            <button className="btn" onClick={finish}>检查并通关</button>
            <button className="btn-secondary" onClick={() => setSelected([])}>清空</button>
          </div>
        </div>
      </section>
    </LevelChrome>
  );
}
