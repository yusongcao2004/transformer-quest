import { useState } from 'react';
import { levels } from '../data/levels';
import { tokenAssembly } from '../data/scenarios';
import { useProgressStore } from '../store/progressStore';
import { LessonLayout } from '../components/LessonLayout';
import { Panel } from '../components/Panel';
import { Feedback } from '../components/Feedback';
import { TokenChip } from '../components/TokenChip';
import { useI18n } from '../lib/i18n';

type Status = 'idle' | 'ok' | 'wrong' | 'solved';

export function Lesson0Tokens() {
  const { t } = useI18n();
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const [picked, setPicked] = useState<number[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const tokens = picked.map((i) => tokenAssembly.pool[i]);

  const pick = (index: number) => {
    const next = [...picked, index];
    const seq = next.map((i) => tokenAssembly.pool[i]);
    setPicked(next);
    if (seq.join('|') === tokenAssembly.correct.join('|')) {
      setStatus('solved');
      completeLevel(0);
    } else {
      setStatus(seq.every((tok, i) => tok === tokenAssembly.correct[i]) ? 'ok' : 'wrong');
    }
  };
  const undo = () => {
    const next = picked.slice(0, -1);
    setPicked(next);
    const seq = next.map((i) => tokenAssembly.pool[i]);
    setStatus(next.length === 0 ? 'idle' : seq.every((tok, i) => tok === tokenAssembly.correct[i]) ? 'ok' : 'wrong');
  };

  const wrongToken = tokens.find((tok, i) => tok !== tokenAssembly.correct[i]);
  const message = {
    idle: t('Click the pieces in order to rebuild the sentence.', '按顺序点击这些小块，把句子拼回去。'),
    ok: t(`${tokens.length} of ${tokenAssembly.correct.length} so far. Keep going.`, `已拼好 ${tokens.length} / ${tokenAssembly.correct.length} 个，继续。`),
    wrong: t(
      `“${wrongToken}” is not how this sentence is split. Here each word is its own token, and the full stop is a separate token too.`,
      `这句话不是这样切的，“${wrongToken}” 不对。这里每个单词各是一个 token，句号也单独算一个。`
    ),
    solved: t(
      'Correct: six tokens. From here on the model never sees letters again, only these six pieces.',
      '正确：一共 6 个 token。从这里开始，模型再也看不到字母，只看到这 6 个小块。'
    )
  }[status];

  return (
    <LessonLayout
      level={levels[0]}
      notes={
        <>
          <p>
            {t(
              'Real tokenizers are learned from data, usually with byte-pair encoding. Common words become one token; rare words are cut into pieces, for example “unbelievable” → “un” + “believ” + “able”.',
              '真实的分词器是从数据里学出来的，常用的方法是 byte-pair encoding（BPE）。常见的词是一个 token，少见的词会被切成几段，比如 “unbelievable” → “un” + “believ” + “able”。'
            )}
          </p>
          <p>
            {t('A leading space is usually part of the token, so “ door” and “door” can be different tokens. This course ignores spaces to keep things readable.', '单词前面的空格通常也算在 token 里，所以 “ door” 和 “door” 可能是两个不同的 token。为了好读，本课程忽略了空格。')}
          </p>
        </>
      }
    >
      <Panel title={t('Rebuild the sentence from tokens', '用 token 拼回这句话')}>
        <p className="font-serif text-2xl text-fg sm:text-3xl">{tokenAssembly.text}</p>

        <div className="mt-6 min-h-[52px] rounded-lg border border-dashed border-line/15 p-2.5" aria-label={t('Your tokens', '你拼出的 token')}>
          <div className="flex flex-wrap gap-1.5">
            {tokens.length === 0 && <span className="px-1 py-1.5 text-sm text-faint">{t('Your tokens appear here', '拼出的 token 显示在这里')}</span>}
            {tokens.map((tok, i) => (
              <span
                key={i}
                className={`chip ${tok === tokenAssembly.correct[i] ? 'border-accent/35 bg-accent/[0.07] text-accent' : 'border-bad/40 bg-bad/[0.06] text-bad'}`}
              >
                {tok}
                <span className="ml-1.5 text-[10px] text-faint">{i}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {tokenAssembly.pool.map((tok, i) => (
            <TokenChip key={i} label={tok} disabled={picked.includes(i) || status === 'solved'} onClick={() => pick(i)} />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button className="btn-secondary focus-ring" onClick={undo} disabled={picked.length === 0 || status === 'solved'}>
            {t('Undo', '撤销')}
          </button>
          <button className="btn-secondary focus-ring" onClick={() => { setPicked([]); setStatus('idle'); }} disabled={picked.length === 0}>
            {t('Start over', '重来')}
          </button>
        </div>
        <div className="mt-5">
          <Feedback tone={status === 'solved' ? 'good' : status === 'wrong' ? 'bad' : 'neutral'}>{message}</Feedback>
        </div>
      </Panel>
    </LessonLayout>
  );
}
