import { useMemo, useState } from 'react';
import { levels } from '../data/levels';
import { nextTokenScenario } from '../data/scenarios';
import { addVec, layerNorm, nextTokenProbabilities, relu } from '../lib/transformerMath';
import { useProgressStore } from '../store/progressStore';
import { LevelChrome } from '../components/LevelChrome';
import { useI18n } from '../lib/i18n';
import type { Localized } from '../types';

const pipeline = [
  'Tokenization',
  'Embedding + Position',
  'Masked Self-Attention',
  'Residual + Norm ①',
  'Feed Forward Network',
  'Residual + Norm ②',
  'Output Projection',
  'Logits → Softmax',
  'Next Token'
];

export function Level7NextToken({ onBack }: { onBack: () => void }) {
  const { t, tl } = useI18n();
  const [assembled, setAssembled] = useState<string[]>([]);
  const [attention, setAttention] = useState(0.7);
  const [feedback, setFeedback] = useState<Localized>({
    en: 'Assemble the forward pass in the correct order.',
    zh: '按正确顺序组装 forward pass。'
  });
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const level = levels[7];
  const trace = useMemo(() => {
    const attentionOutput = nextTokenScenario.valueDoorBoost.map((value) => value * attention);
    const residualOne = addVec(nextTokenScenario.hiddenBase, attentionOutput);
    const normOne = layerNorm(residualOne);
    const ffn = relu([normOne[0] * 0.7 + 0.12, normOne[1] * 0.55, normOne[2] * 0.8 + 0.08]);
    const hidden = layerNorm(addVec(normOne, ffn));
    const probs = nextTokenProbabilities(hidden, nextTokenScenario.outputProjection, nextTokenScenario.candidates);
    return { attentionOutput, residualOne, normOne, ffn, hidden, probs };
  }, [attention]);
  const add = (step: string) => {
    const next = [...assembled, step];
    setAssembled(next);
    const expected = pipeline[next.length - 1];
    setFeedback(
      step === expected
        ? { en: 'Module order is correct.', zh: '模块顺序正确。' }
        : { en: `Wrong order: ${expected} should come next.`, zh: `顺序错误：这里应接 ${expected}。` }
    );
  };
  const finish = () => {
    const ok = assembled.join('|') === pipeline.join('|');
    const top = [...trace.probs].sort((a, b) => b.probability - a.probability)[0];
    if (ok && top.token === 'door') {
      completeLevel(7, 3);
      setFeedback({
        en: 'Full forward pass ran successfully: after hidden → logits → softmax, door has the highest probability.',
        zh: '完整 forward pass 运行成功：hidden → logits → softmax 后，door 概率最高。'
      });
    } else
      setFeedback({
        en: 'The assembly is not correct yet, or the attention is too weak for a stable prediction.',
        zh: '还没有完成正确组装，或 attention 太弱导致预测不稳定。'
      });
  };
  return (
    <LevelChrome
      level={level}
      onBack={onBack}
      deepDive={
        <div className="space-y-2">
          <p>{t('This is a low-dimensional teaching model — real LLMs have far more parameters, but the core data flow is the same.', '此处为教学用低维简化模型，真实 LLM 的参数规模更大，但核心数据流一致。')}</p>
          <p>{t('This level uses a simplified Transformer block for teaching. The placement of layer normalization can differ between the original Transformer and modern decoder-only LLMs — e.g. Post-Norm vs Pre-Norm — but attention, FFN, residual, and normalization together form the core information-processing path.', '本关采用教学用简化 Transformer Block 结构。原始 Transformer 与不同现代 Decoder-only LLM 中，Layer Normalization 的放置方式可能不同，例如 Post-Norm 与 Pre-Norm；但 Attention、FFN、Residual 和 Normalization 共同构成核心信息处理路径。')}</p>
        </div>
      }
    >
      <section className="panel grid gap-6 p-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="text-xl font-bold text-white">{t('Module Warehouse', '模块仓库')}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">{pipeline.map((step) => <button key={step} className="btn-secondary text-left text-xs" onClick={() => add(step)}>{step}</button>)}</div>
          <label className="mt-5 block text-sm text-slate-300">{t('Tune the opens → door attention connection', '调节 opens → door 相关 attention connection')}</label>
          <input className="mt-2 w-full" type="range" min="0" max="1" step="0.05" value={attention} onChange={(event) => setAttention(Number(event.target.value))} />
          <button className="btn mt-4" onClick={finish}>{t('Run forward pass', '运行 forward pass')}</button>
          <button className="btn-secondary ml-3 mt-4" onClick={() => setAssembled([])}>{t('Reset assembly', '重置组装')}</button>
          <div className="mt-4 rounded-md bg-white/5 p-4 text-sm text-slate-200">{tl(feedback)}</div>
        </div>
        <div className="space-y-4">
          <div className="rounded-md bg-white/5 p-4">
            <div className="font-semibold text-white">Context Tokens</div>
            <div className="mt-2 flex gap-2">{nextTokenScenario.contextTokens.map((token) => <span key={token} className="chip">{token}</span>)}</div>
          </div>
          <div className="grid gap-2">
            {pipeline.map((slot, index) => (
              <div key={slot} className={`rounded-md border px-3 py-2 text-sm ${assembled[index] === slot ? 'border-emerald-300 bg-emerald-400/10 text-white' : assembled[index] ? 'border-rose-300 bg-rose-400/10 text-white' : 'border-white/10 bg-white/5 text-slate-300'}`}>
                {index + 1}. {assembled[index] ?? slot}
              </div>
            ))}
          </div>
          <div className="rounded-md bg-ink p-4 font-mono text-xs leading-6 text-cyanline">
            Attention Output: [{trace.attentionOutput.map((n) => n.toFixed(2)).join(', ')}]<br />
            Hidden Representation: [{trace.hidden.map((n) => n.toFixed(2)).join(', ')}]<br />
            Logits: [{trace.probs.map((p) => `${p.token}:${p.logit.toFixed(2)}`).join(' | ')}]<br />
            Softmax Probabilities: [{trace.probs.map((p) => `${p.token}:${(p.probability * 100).toFixed(1)}%`).join(' | ')}]
          </div>
        </div>
      </section>
    </LevelChrome>
  );
}
