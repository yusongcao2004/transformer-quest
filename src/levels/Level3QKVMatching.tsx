import { useState } from 'react';
import { levels } from '../data/levels';
import { qkvScenario } from '../data/scenarios';
import { useProgressStore } from '../store/progressStore';
import { LevelChrome } from '../components/LevelChrome';
import { TokenChip } from '../components/TokenChip';
import { AttentionLinks } from '../components/AttentionLinks';

export function Level3QKVMatching({ onBack }: { onBack: () => void }) {
  const [choice, setChoice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('点击 it 后，为它选择最应该关注的 Key。');
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const level = levels[3];
  const pick = (option: string) => {
    setChoice(option);
    if (option === qkvScenario.answer) {
      completeLevel(3, 3);
      setFeedback(qkvScenario.explanation);
    } else {
      setFeedback('robot 是动作主体，但 “needed power” 更像 battery 的属性。Key 匹配要看当前 Query 真正在找什么。');
    }
  };
  return (
    <LevelChrome level={level} onBack={onBack}>
      <section className="panel p-6">
        <div className="flex flex-wrap gap-2">{qkvScenario.tokens.map((token, index) => <TokenChip key={`${token}-${index}`} label={token} active={token === qkvScenario.queryToken} />)}</div>
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="rounded-md border border-cyanline/40 bg-white/5 p-4">
            <div className="font-bold text-cyanline">Query / Q</div>
            <p className="mt-2 text-sm text-slate-200">`it` 正在问：我指代谁？谁解释我后面的 “needed power”？</p>
          </div>
          <div className="rounded-md border border-cyanline/40 bg-white/5 p-4">
            <div className="font-bold text-cyanline">Key / K</div>
            <p className="mt-2 text-sm text-slate-200">每个 token 展示自己能匹配的问题：主体、物体、属性、原因。</p>
          </div>
          <div className="rounded-md border border-cyanline/40 bg-white/5 p-4">
            <div className="font-bold text-cyanline">Value / V</div>
            <p className="mt-2 text-sm text-slate-200">被关注后，真正传回的是该 token 的上下文信息。</p>
          </div>
        </div>
        <div className="mt-6 flex gap-4">
          {qkvScenario.options.map((option) => <button key={option} className={`btn-secondary ${choice === option ? 'border-cyanline bg-cyanline/20' : ''}`} onClick={() => pick(option)}>{option}</button>)}
        </div>
        <div className="mt-5 rounded-md border border-white/10 bg-ink/70 p-3">
          <AttentionLinks active={choice === qkvScenario.answer} />
        </div>
        <div className="mt-5 rounded-md bg-white/5 p-4 text-slate-200">{feedback}</div>
      </section>
    </LevelChrome>
  );
}
