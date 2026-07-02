import { useState } from 'react';
import { levels } from '../data/levels';
import { useProgressStore } from '../store/progressStore';
import { LevelChrome } from '../components/LevelChrome';

const correctPath = ['Attention 输出', 'Residual shortcut', 'Layer Normalization', 'Feed Forward Network', '第二次 Residual + Norm'];

export function Level6BlockWorkshop({ onBack }: { onBack: () => void }) {
  const [path, setPath] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('按顺序修复 Transformer Block 电路。');
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const level = levels[5];
  const options = ['Feed Forward Network', 'Layer Normalization', 'Residual shortcut', 'Attention 输出', '第二次 Residual + Norm'];
  const add = (item: string) => {
    const next = [...path, item];
    setPath(next);
    const expected = correctPath[next.length - 1];
    if (item !== expected) {
      setFeedback(item === 'Feed Forward Network' && next.length < 4 ? 'FFN 不能替代 Attention 后的稳定路径；先保留原信息并归一化。' : `这里应连接 ${expected}。`);
    } else {
      setFeedback('连接正确，继续修复下一段。');
    }
  };
  const finish = () => {
    if (path.join('|') === correctPath.join('|')) {
      completeLevel(6, 3);
      setFeedback('Block 已修复：Attention 交换信息，FFN 加工表示，Residual 和 Norm 稳定信息流。');
    } else setFeedback('电路顺序还不稳定。请按照 Attention → Residual → Norm → FFN → Residual + Norm 修复。');
  };
  return (
    <LevelChrome
      level={level}
      onBack={onBack}
      deepDive={
        <p>
          本关采用教学用简化 Transformer Block 结构。原始 Transformer 与不同现代 Decoder-only LLM 中，Layer Normalization 的放置方式可能不同，例如 Post-Norm 与 Pre-Norm；但 Attention、FFN、Residual 和 Normalization 共同构成核心信息处理路径。
        </p>
      }
    >
      <section className="panel grid grid-cols-[0.9fr_1.1fr] gap-6 p-6">
        <div>
          <h2 className="text-xl font-bold text-white">可连接模块</h2>
          <div className="mt-4 grid gap-3">{options.map((item) => <button key={item} className="btn-secondary text-left" onClick={() => add(item)}>{item}</button>)}</div>
          <button className="btn mt-5" onClick={finish}>检查电路</button>
          <button className="btn-secondary ml-3 mt-5" onClick={() => setPath([])}>重置</button>
          <div className="mt-4 rounded-md bg-white/5 p-4 text-sm text-slate-200">{feedback}</div>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Transformer Block 电路</h2>
          <div className="mt-5 grid gap-3">
            {correctPath.map((slot, index) => (
              <div key={slot} className={`rounded-md border p-4 ${path[index] === slot ? 'border-emerald-300 bg-emerald-400/10' : path[index] ? 'border-rose-300 bg-rose-400/10' : 'border-white/10 bg-white/5'}`}>
                <span className="text-sm text-slate-400">Step {index + 1}</span>
                <div className="mt-1 font-semibold text-white">{path[index] ?? '等待连接...'}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </LevelChrome>
  );
}
