import React, { useMemo, useState } from 'react';
import { Check, X, RotateCcw, Shuffle, Volume2, Square } from 'lucide-react';
import { Lv, QUIZ, UI_STRINGS } from '../data/lessonData';
import { Lang } from '../types';
import { formatNum, parseStudentNumber } from '../utils/mathEval';
import { richTextToSpeechParagraphs } from '../utils/speechUtils';
import { RichText } from './RichText';

interface SpeechControls {
  speakingId: string | null;
  speakSequence: (id: string, segs: string[]) => void;
  stop: () => void;
}

interface TabPracticeProps {
  lang: Lang;
  speech: SpeechControls;
}

const LETTERS = ['A', 'B', 'C', 'D'];

function tfScore(correctCount: number): number {
  if (correctCount === 1) return 0.1;
  if (correctCount === 2) return 0.25;
  if (correctCount === 3) return 0.5;
  if (correctCount === 4) return 1.0;
  return 0;
}

function lvLabel(lv: Lv, lang: Lang): string {
  if (lv === 'nb') return UI_STRINGS.lv_nb[lang];
  if (lv === 'th') return UI_STRINGS.lv_th[lang];
  return UI_STRINGS.lv_vd[lang];
}

function shuffleOrder(len: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const TabPractice: React.FC<TabPracticeProps> = ({ lang, speech }) => {
  // Part I MCQ state
  const [instantMode, setInstantMode] = useState(true);
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [mcqPicks, setMcqPicks] = useState<Record<string, number>>({});
  const [optionOrders, setOptionOrders] = useState<Record<string, number[]>>(() => {
    const map: Record<string, number[]> = {};
    QUIZ.multipleChoice.forEach((q) => {
      map[q.id] = [0, 1, 2, 3];
    });
    return map;
  });

  // Part II True/False state
  const [tfPicks, setTfPicks] = useState<Record<string, Record<number, boolean>>>({});
  const [tfSubmitted, setTfSubmitted] = useState(false);

  // Part III Short Answer state
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  const checkSaCorrect = (id: string): boolean => {
    const q = QUIZ.shortAnswer.find((item) => item.id === id);
    if (!q) return false;
    const raw = (saInputs[id] ?? '').trim();
    if (!raw) return false;
    const normalizedStr = raw.replace(/\s+/g, '').replace(/,/g, '.').replace(/\u2212/g, '-');
    if (q.acceptedAnswers.some((a) => a.replace(/,/g, '.') === normalizedStr)) return true;
    const numUser = parseStudentNumber(raw);
    const numTarget = parseStudentNumber(q.answer);
    if (Number.isFinite(numUser) && Number.isFinite(numTarget)) {
      return Math.abs(numUser - numTarget) <= 0.01;
    }
    return false;
  };

  // Scoring breakdown
  const part1Points = useMemo(() => {
    let pts = 0;
    QUIZ.multipleChoice.forEach((q) => {
      if (mcqPicks[q.id] === q.correctIndex) pts += 0.25;
    });
    return pts;
  }, [mcqPicks]);

  const part2Details = useMemo(() => {
    return QUIZ.trueFalse.map((block) => {
      const picks = tfPicks[block.id] ?? {};
      let correctCount = 0;
      block.statements.forEach((st, idx) => {
        if (picks[idx] === st.isTrue) correctCount += 1;
      });
      return { id: block.id, correctCount, points: tfScore(correctCount) };
    });
  }, [tfPicks]);

  const part2Points = part2Details.reduce((sum, d) => sum + d.points, 0);

  const part3Points = useMemo(() => {
    let pts = 0;
    QUIZ.shortAnswer.forEach((q) => {
      if (saChecked[q.id] && checkSaCorrect(q.id)) pts += 0.5;
    });
    return pts;
  }, [saChecked, saInputs]);

  const maxPoints = QUIZ.multipleChoice.length * 0.25 + QUIZ.trueFalse.length * 1.0 + QUIZ.shortAnswer.length * 0.5; // 5.5
  const totalEarned = part1Points + part2Points + part3Points;
  const scaled10 = (totalEarned / maxPoints) * 10;

  const doShuffle = () => {
    const map: Record<string, number[]> = {};
    QUIZ.multipleChoice.forEach((q) => {
      map[q.id] = shuffleOrder(q.options.length);
    });
    setOptionOrders(map);
  };

  const resetAll = () => {
    setMcqPicks({});
    setMcqSubmitted(false);
    setTfPicks({});
    setTfSubmitted(false);
    setSaInputs({});
    setSaChecked({});
  };

  const renderListenBtn = (id: string, textEn: string, label?: string) => {
    if (lang !== 'en') return null;
    const isSpeaking = speech.speakingId === id;
    return (
      <button
        type="button"
        onClick={() =>
          isSpeaking
            ? speech.stop()
            : speech.speakSequence(id, richTextToSpeechParagraphs(textEn).map((p) => p.spoken))
        }
        className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[34px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
      >
        {isSpeaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
        {isSpeaking ? UI_STRINGS.stop.en : label ?? UI_STRINGS.listen.en}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.tab4[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Phần I (6 câu × 0,25đ) · Phần II (2 câu Đ/S × tối đa 1đ) · Phần III (4 câu × 0,5đ) → Quy đổi thang 10.'
              : 'Part I (6 × 0.25 pts) · Part II (2 T/F × max 1 pt) · Part III (4 × 0.5 pts) → Scaled to 10.'}
          </p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Làm lại toàn bộ' : 'Reset all'}
        </button>
      </section>

      {/* PART I: MCQ */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.part1[lang]}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={instantMode}
                onChange={(e) => setInstantMode(e.target.checked)}
                className="accent-blue-700 w-4 h-4"
              />
              {lang === 'vi' ? 'Báo ngay khi chọn' : 'Instant feedback'}
            </label>
            <button
              type="button"
              onClick={doShuffle}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Xáo đáp án' : 'Shuffle options'}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {QUIZ.multipleChoice.map((q, qIdx) => {
            const order = optionOrders[q.id] ?? [0, 1, 2, 3];
            const pickedOrig = mcqPicks[q.id];
            const showResult = (instantMode && pickedOrig !== undefined) || mcqSubmitted;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${qIdx + 1}` : `Question ${qIdx + 1}`} · {lvLabel(q.lv, lang)}
                  </div>
                  {renderListenBtn(
                    `qz-mc-${q.id}`,
                    q.question.en + '\n' + order.map((origIdx, dispIdx) => `Option ${LETTERS[dispIdx]}. ${q.options[origIdx].en}`).join('\n')
                  )}
                </div>

                <div className="text-[15px] font-medium text-slate-900 dark:text-slate-100">
                  <RichText text={q.question[lang]} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {order.map((origIdx, dispIdx) => {
                    const selected = pickedOrig === origIdx;
                    const isRight = origIdx === q.correctIndex;
                    let cls =
                      'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100 hover:border-blue-500';
                    if (showResult) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                      else if (selected) cls = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                      else cls = 'border-slate-200 dark:border-slate-800 opacity-75';
                    } else if (selected) {
                      cls = 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200';
                    }
                    return (
                      <button
                        key={dispIdx}
                        type="button"
                        onClick={() => setMcqPicks((prev) => ({ ...prev, [q.id]: origIdx }))}
                        className={`flex items-start gap-2 px-3.5 py-2.5 min-h-[46px] rounded-lg border text-left text-sm cursor-pointer transition-colors ${cls}`}
                      >
                        <span className="font-bold shrink-0">{LETTERS[dispIdx]}.</span>
                        <span className="flex-1"><RichText text={q.options[origIdx][lang]} inline /></span>
                        {showResult && isRight && <Check className="w-4 h-4 shrink-0 text-emerald-600" />}
                        {showResult && selected && !isRight && <X className="w-4 h-4 shrink-0 text-red-600" />}
                      </button>
                    );
                  })}
                </div>

                {showResult && (
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3 text-sm text-slate-700 dark:text-slate-200 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${pickedOrig === q.correctIndex ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                        {pickedOrig === q.correctIndex ? `✓ ${UI_STRINGS.correct[lang]}` : `✗ ${UI_STRINGS.wrong[lang]}`}
                      </span>
                      {renderListenBtn(`qz-mc-exp-${q.id}`, q.explanation.en, UI_STRINGS.listenSolution.en)}
                    </div>
                    <RichText text={q.explanation[lang]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!instantMode && (
          <button
            type="button"
            onClick={() => setMcqSubmitted(true)}
            className="px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
          >
            {UI_STRINGS.submit[lang]} ({UI_STRINGS.part1[lang]})
          </button>
        )}
      </section>

      {/* PART II: TRUE / FALSE */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.part2[lang]}
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi' ? 'Bậc điểm: 1 ý → 0,1 · 2 ý → 0,25 · 3 ý → 0,5 · 4 ý → 1,0' : 'Scale: 1 → 0.1 · 2 → 0.25 · 3 → 0.5 · 4 → 1.0'}
          </span>
        </div>

        <div className="space-y-4">
          {QUIZ.trueFalse.map((block, bIdx) => {
            const detail = part2Details[bIdx];
            const picks = tfPicks[block.id] ?? {};
            return (
              <div
                key={block.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${bIdx + 1}` : `Block ${bIdx + 1}`} · {lvLabel(block.lv, lang)}
                  </div>
                  {renderListenBtn(`qz-tf-${block.id}`, block.stem.en)}
                </div>
                <div className="text-[15px] font-medium text-slate-900 dark:text-slate-100">
                  <RichText text={block.stem[lang]} />
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {block.statements.map((st, sIdx) => {
                    const userChoice = picks[sIdx];
                    const isRight = userChoice === st.isTrue;
                    return (
                      <div key={sIdx} className="py-3 space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="text-sm text-slate-800 dark:text-slate-100 flex-1">
                            <span className="font-semibold mr-1.5">{['a)', 'b)', 'c)', 'd)'][sIdx]}</span>
                            <RichText text={st.text[lang]} inline />
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setTfPicks((prev) => ({
                                  ...prev,
                                  [block.id]: { ...(prev[block.id] ?? {}), [sIdx]: true },
                                }))
                              }
                              className={`px-3.5 py-1.5 min-h-[38px] text-xs font-semibold rounded-lg border cursor-pointer ${
                                userChoice === true
                                  ? 'bg-blue-700 text-white border-blue-700'
                                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {UI_STRINGS.true_[lang]}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setTfPicks((prev) => ({
                                  ...prev,
                                  [block.id]: { ...(prev[block.id] ?? {}), [sIdx]: false },
                                }))
                              }
                              className={`px-3.5 py-1.5 min-h-[38px] text-xs font-semibold rounded-lg border cursor-pointer ${
                                userChoice === false
                                  ? 'bg-blue-700 text-white border-blue-700'
                                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {UI_STRINGS.false_[lang]}
                            </button>
                          </div>
                        </div>

                        {tfSubmitted && (
                          <div
                            className={`rounded-lg p-2.5 text-xs space-y-0.5 ${
                              isRight
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                                : 'bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300'
                            }`}
                          >
                            <span className="font-semibold">
                              {isRight ? '✓ ' : '✗ '}
                              {lang === 'vi' ? 'Đáp án đúng: ' : 'Answer: '}
                              {st.isTrue ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]} —{' '}
                            </span>
                            <RichText text={st.explanation[lang]} inline />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {tfSubmitted && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-sm font-semibold text-blue-700 dark:text-blue-300 font-mono-num">
                    {lang === 'vi'
                      ? `Bạn đúng ${detail.correctCount}/4 ý → ${formatNum(detail.points, lang, 2)} điểm`
                      : `You got ${detail.correctCount}/4 → ${formatNum(detail.points, lang, 2)} pts`}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setTfSubmitted(true)}
          className="px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
        >
          {UI_STRINGS.submit[lang]} ({UI_STRINGS.part2[lang]})
        </button>
      </section>

      {/* PART III: SHORT ANSWER */}
      <section className="space-y-4">
        <div className="pb-1 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.part3[lang]}
          </h3>
        </div>

        <div className="space-y-4">
          {QUIZ.shortAnswer.map((q, idx) => {
            const checked = Boolean(saChecked[q.id]);
            const isRight = checked && checkSaCorrect(q.id);
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${idx + 1}` : `Question ${idx + 1}`} · {lvLabel(q.lv, lang)}
                  </div>
                  {renderListenBtn(`qz-sa-${q.id}`, q.question.en)}
                </div>
                <div className="text-[15px] font-medium text-slate-900 dark:text-slate-100">
                  <RichText text={q.question[lang]} />
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={saInputs[q.id] ?? ''}
                    onChange={(e) => setSaInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder={UI_STRINGS.yourAnswer[lang]}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setSaChecked((prev) => ({ ...prev, [q.id]: true }));
                    }}
                    className="flex-1 min-w-[160px] min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setSaChecked((prev) => ({ ...prev, [q.id]: true }))}
                    className="px-4 py-2 min-h-[42px] text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
                  >
                    {lang === 'vi' ? 'Kiểm tra' : 'Check'}
                  </button>
                  {checked && (
                    <button
                      type="button"
                      onClick={() => {
                        setSaChecked((prev) => ({ ...prev, [q.id]: false }));
                        setSaInputs((prev) => ({ ...prev, [q.id]: '' }));
                      }}
                      className="px-3 py-2 min-h-[42px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
                    >
                      {UI_STRINGS.retry[lang]}
                    </button>
                  )}
                </div>

                {checked && (
                  <div
                    className={`rounded-lg p-3 text-sm space-y-1 ${
                      isRight
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                        : 'bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300'
                    }`}
                  >
                    <div className="font-semibold">
                      {isRight
                        ? `✓ ${UI_STRINGS.correct[lang]}`
                        : `✗ ${UI_STRINGS.wrong[lang]} — ${lang === 'vi' ? 'Đáp số:' : 'Answer:'} ${lang === 'vi' ? q.answer.replace('.', ',') : q.answer}`}
                    </div>
                    <div className="text-slate-800 dark:text-slate-200">
                      <RichText text={q.explanation[lang]} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final Score Summary */}
      <section className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {lang === 'vi' ? 'Tổng kết điểm luyện tập' : 'Practice score summary'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-mono-num mt-0.5">
              {lang === 'vi'
                ? `Phần I: ${formatNum(part1Points, lang, 2)}/1,5 · Phần II: ${formatNum(part2Points, lang, 2)}/2 · Phần III: ${formatNum(part3Points, lang, 2)}/2`
                : `Part I: ${formatNum(part1Points, lang, 2)}/1.5 · Part II: ${formatNum(part2Points, lang, 2)}/2 · Part III: ${formatNum(part3Points, lang, 2)}/2`}
            </p>
          </div>
          <div className="text-right font-mono-num">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? 'Quy đổi thang 10' : 'Scaled to 10'}
            </div>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
              {formatNum(scaled10, lang, 2)} / 10
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
