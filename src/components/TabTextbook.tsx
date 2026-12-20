import React, { useMemo, useState } from 'react';
import {
  Lightbulb,
  BookOpen,
  LineChart,
  MessageSquare,
  Volume2,
  Square,
  Search,
  ExternalLink,
  Check,
  X,
} from 'lucide-react';
import { Level, SGK_ITEMS, SgkItem, UI_STRINGS } from '../data/lessonData';
import { Lang, NavPayload } from '../types';
import { richTextToSpeechParagraphs } from '../utils/speechUtils';
import { MathPlot } from './MathPlot';
import { RichText } from './RichText';

interface SpeechControls {
  speakingId: string | null;
  activeSegmentIdx: number;
  totalSegments: number;
  speakSequence: (id: string, segs: string[]) => void;
  stop: () => void;
}

interface TabTextbookProps {
  lang: Lang;
  speech: SpeechControls;
  onNavigate: (payload: NavPayload) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];
const LS_MCQ_KEY = 'toan11_ch6_tb_mcq';
const LS_DONE_KEY = 'toan11_ch6_tb_done';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getToolLink(itemId: string, lang: Lang): { label: string; payload: NavPayload } | null {
  switch (itemId) {
    case 'bt-6-27':
    case 'bt-6-28':
      return {
        label: lang === 'vi' ? 'Thử với số' : 'Try with numbers',
        payload: { tab: 'theory', canvas: 'power-check' },
      };
    case 'bt-6-29':
      return {
        label: lang === 'vi' ? 'Kiểm tra bằng số' : 'Verify numerically',
        payload: { tab: 'lab', labTool: 'identity', labPreset: '629' },
      };
    case 'bt-6-30':
      return {
        label: lang === 'vi' ? 'Kiểm tra bằng số' : 'Verify numerically',
        payload: { tab: 'lab', labTool: 'identity', labPreset: '630' },
      };
    case 'bt-6-31':
      return {
        label: lang === 'vi' ? 'Mở minh hoạ số' : 'Open log check',
        payload: { tab: 'theory', canvas: 'log-check' },
      };
    case 'bt-6-32':
    case 'bt-6-33':
    case 'bt-6-34':
      return {
        label: lang === 'vi' ? 'Mở đồ thị cơ số' : 'Explore base graphs',
        payload: { tab: 'theory', canvas: 'graph-bases' },
      };
    case 'bt-6-35':
      return {
        label: lang === 'vi' ? 'Kiểm tra bằng số' : 'Verify numerically',
        payload: { tab: 'lab', labTool: 'identity', labPreset: '635' },
      };
    case 'bt-6-36':
      return {
        label: lang === 'vi' ? 'Xem các bước giải' : 'Step-by-step recap',
        payload: { tab: 'theory', canvas: 'eq-ineq-recap' },
      };
    case 'bt-6-37':
      return {
        label: lang === 'vi' ? 'Mở công cụ tập xác định' : 'Open domain finder',
        payload: { tab: 'lab', labTool: 'domain', labPreset: '637a' },
      };
    case 'bt-6-38':
      return {
        label: lang === 'vi' ? 'Mở công cụ lạm phát' : 'Open inflation tool',
        payload: { tab: 'lab', labTool: 'models', labPreset: '638a' },
      };
    case 'bt-6-39':
      return {
        label: lang === 'vi' ? 'Mở công cụ tăng trưởng' : 'Open growth tool',
        payload: { tab: 'lab', labTool: 'models', labPreset: '639a' },
      };
    case 'bt-6-40':
      return {
        label: lang === 'vi' ? 'Mở công cụ Benford' : 'Open Benford tool',
        payload: { tab: 'lab', labTool: 'benford', labPreset: '640b' },
      };
    default:
      return null;
  }
}

export const TabTextbook: React.FC<TabTextbookProps> = ({ lang, speech, onNavigate }) => {
  const [sectionFilter, setSectionFilter] = useState<'all' | 'trac-nghiem' | 'tu-luan'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | Level>('all');
  const [query, setQuery] = useState('');

  const [mcqPicks, setMcqPicks] = useState<Record<string, number>>(() => loadJson(LS_MCQ_KEY, {}));
  const [understood, setUnderstood] = useState<Record<string, boolean>>(() => loadJson(LS_DONE_KEY, {}));
  const [hintCounts, setHintCounts] = useState<Record<string, number>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [openPlots, setOpenPlots] = useState<Record<string, boolean>>({});

  const isTeacher = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('teacher') === '1';
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SGK_ITEMS.filter((item) => {
      if (sectionFilter !== 'all' && item.sectionId !== sectionFilter) return false;
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (q) {
        const hay = `${item.name.vi} ${item.name.en} ${item.problem.vi} ${item.problem.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sectionFilter, levelFilter, query]);

  const partAItems = filtered.filter((it) => it.sectionId === 'trac-nghiem');
  const partBItems = filtered.filter((it) => it.sectionId === 'tu-luan');

  const totalMcqCorrect = useMemo(() => {
    return SGK_ITEMS.filter((it) => it.mcq && mcqPicks[it.id] === it.mcq.correct).length;
  }, [mcqPicks]);

  const totalUnderstood = useMemo(() => {
    return SGK_ITEMS.filter((it) => understood[it.id]).length;
  }, [understood]);

  const pickMcq = (item: SgkItem, idx: number) => {
    const next = { ...mcqPicks, [item.id]: idx };
    setMcqPicks(next);
    try {
      localStorage.setItem(LS_MCQ_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setOpenSolutions((prev) => ({ ...prev, [item.id]: true }));
  };

  const toggleUnderstood = (id: string) => {
    const next = { ...understood, [id]: !understood[id] };
    setUnderstood(next);
    try {
      localStorage.setItem(LS_DONE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const levelLabel = (lv: Level) => {
    if (lv === 'basic') return UI_STRINGS.level_basic[lang];
    if (lv === 'standard') return UI_STRINGS.level_standard[lang];
    return UI_STRINGS.level_advanced[lang];
  };

  const levelColor = (lv: Level) => {
    if (lv === 'basic') return 'text-emerald-700 dark:text-emerald-400';
    if (lv === 'standard') return 'text-blue-700 dark:text-blue-400';
    return 'text-amber-700 dark:text-amber-400';
  };

  const renderCard = (item: SgkItem) => {
    const hintLines = item.hint[lang].split('\n').filter((l) => l.trim().length > 0);
    const shownHints = hintCounts[item.id] ?? 0;
    const allHintsShown = shownHints >= hintLines.length;
    const solOpen = Boolean(openSolutions[item.id]);
    const plotOpen = Boolean(openPlots[item.id]);
    const picked = mcqPicks[item.id];
    const hasPick = picked !== undefined;
    const toolLink = getToolLink(item.id, lang);

    const probSpeechId = `tb-prob-${item.id}`;
    const solSpeechId = `tb-sol-${item.id}`;
    const isSpeakingProb = speech.speakingId === probSpeechId;
    const isSpeakingSol = speech.speakingId === solSpeechId;

    const handleListenProblem = () => {
      const segs = richTextToSpeechParagraphs(item.problem.en).map((p) => p.spoken);
      if (item.mcq) {
        item.mcq.options.forEach((opt, i) => {
          const spoken = richTextToSpeechParagraphs(opt.en).map((p) => p.spoken).join(' ');
          segs.push(`Option ${LETTERS[i]}. ${spoken}`);
        });
      }
      speech.speakSequence(probSpeechId, segs);
    };

    const handleListenSolution = () => {
      const segs = richTextToSpeechParagraphs(item.solution.en).map((p) => p.spoken);
      speech.speakSequence(solSpeechId, segs);
    };

    const handleAskTutor = () => {
      const optText = item.mcq
        ? '\n' + item.mcq.options.map((o, i) => `${LETTERS[i]}. ${o[lang]}`).join('\n')
        : '';
      const prompt =
        lang === 'vi'
          ? `Giúp mình làm ${item.name.vi}:\n${item.problem.vi}${optText}`
          : `Help me solve ${item.name.en}:\n${item.problem.en}${optText}`;
      onNavigate({ tab: 'tutor', tutorPrompt: prompt, tutorTitle: item.name[lang] });
    };

    const solLines = item.solution[lang].split('\n').filter((l) => l.trim().length > 0);

    return (
      <article
        key={item.id}
        id={item.id}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4"
      >
        {/* Header meta (clean unboxed typographic metadata) */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span>{UI_STRINGS.page[lang]} {item.page}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className={`font-semibold ${levelColor(item.level)}`}>{levelLabel(item.level)}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {item.name[lang]}
            </h3>
          </div>

          <label className="inline-flex items-center gap-2 min-h-[38px] text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(understood[item.id])}
              onChange={() => toggleUnderstood(item.id)}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
            <span>{lang === 'vi' ? 'Tôi đã hiểu bài này' : 'I understand this'}</span>
          </label>
        </div>

        {/* Problem */}
        <div className="text-[15px] text-slate-800 dark:text-slate-100">
          <RichText text={item.problem[lang]} />
        </div>

        {/* EN Listen to problem */}
        {lang === 'en' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={isSpeakingProb ? speech.stop : handleListenProblem}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              {isSpeakingProb ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
              {isSpeakingProb ? UI_STRINGS.stop.en : UI_STRINGS.listenProblem.en}
            </button>
            <button
              type="button"
              onClick={isSpeakingSol ? speech.stop : handleListenSolution}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              {isSpeakingSol ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
              {isSpeakingSol ? UI_STRINGS.stop.en : UI_STRINGS.listenSolution.en}
            </button>
          </div>
        )}

        {/* MCQ Options (order strictly preserved!) */}
        {item.mcq && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {item.mcq.options.map((opt, idx) => {
                const isSelected = picked === idx;
                const isRight = idx === item.mcq!.correct;
                let cls =
                  'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/30';
                if (hasPick) {
                  if (isRight) {
                    cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                  } else if (isSelected && !isRight) {
                    cls = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                  } else {
                    cls = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => pickMcq(item, idx)}
                    className={`flex items-start gap-2.5 text-left px-3.5 py-2.5 min-h-[48px] rounded-lg border text-sm transition-colors cursor-pointer ${cls}`}
                  >
                    <span className="font-bold shrink-0 mt-0.5">{LETTERS[idx]}.</span>
                    <span className="flex-1 min-w-0">
                      <RichText text={opt[lang]} inline />
                    </span>
                    {hasPick && isRight && <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />}
                    {hasPick && isSelected && !isRight && <X className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />}
                  </button>
                );
              })}
            </div>
            {hasPick && (
              <div
                className={`text-xs font-semibold ${
                  picked === item.mcq.correct
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-700 dark:text-red-400'
                }`}
              >
                {picked === item.mcq.correct
                  ? `✓ ${UI_STRINGS.correct[lang]}`
                  : `✗ ${UI_STRINGS.wrong[lang]} — ${lang === 'vi' ? 'Đáp án đúng là' : 'Correct answer'}: ${LETTERS[item.mcq.correct]}`}
              </div>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            disabled={allHintsShown}
            onClick={() => setHintCounts((prev) => ({ ...prev, [item.id]: Math.min(hintLines.length, (prev[item.id] ?? 0) + 1) }))}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            {shownHints === 0 ? UI_STRINGS.hint[lang] : allHintsShown ? (lang === 'vi' ? 'Đã hiện hết gợi ý' : 'All hints shown') : UI_STRINGS.nextHint[lang]}
          </button>

          <button
            type="button"
            onClick={() => setOpenSolutions((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/60 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {solOpen ? (lang === 'vi' ? 'Ẩn lời giải' : 'Hide solution') : UI_STRINGS.solution[lang]}
          </button>

          {item.plots && item.plots.length > 0 && (
            <button
              type="button"
              onClick={() => setOpenPlots((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              <LineChart className="w-3.5 h-3.5" />
              {plotOpen ? (lang === 'vi' ? 'Ẩn đồ thị' : 'Hide graph') : lang === 'vi' ? 'Xem đồ thị' : 'Show graph'}
            </button>
          )}

          {toolLink && (
            <button
              type="button"
              onClick={() => onNavigate(toolLink.payload)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {toolLink.label}
            </button>
          )}

          <button
            type="button"
            onClick={handleAskTutor}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Hỏi gia sư' : 'Ask tutor'}
          </button>
        </div>

        {/* Progressive hints */}
        {shownHints > 0 && (
          <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-1.5 text-sm text-slate-800 dark:text-slate-100">
            <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              {UI_STRINGS.hint[lang]} ({shownHints}/{hintLines.length})
            </div>
            {hintLines.slice(0, shownHints).map((line, idx) => (
              <div key={idx}>
                <RichText text={line} />
              </div>
            ))}
          </div>
        )}

        {/* Full solution */}
        {solOpen && (
          <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/25 p-3.5 space-y-1.5 text-sm text-slate-800 dark:text-slate-100">
            <div className="text-xs font-semibold text-blue-800 dark:text-blue-300">
              {UI_STRINGS.solution[lang]}
            </div>
            {solLines.map((line, idx) => {
              const active = isSpeakingSol && speech.activeSegmentIdx === idx;
              return (
                <div
                  key={idx}
                  className={active ? 'rounded bg-blue-200/70 dark:bg-blue-900/60 px-2 py-0.5' : ''}
                >
                  <RichText text={line} />
                </div>
              );
            })}
          </div>
        )}

        {/* Plots */}
        {plotOpen && item.plots && (
          <div className="space-y-3">
            {item.plots.map((pl, idx) => (
              <MathPlot
                key={idx}
                plot={pl}
                lang={lang}
                caption={
                  item.id === 'bt-6-34'
                    ? lang === 'vi'
                      ? 'minh hoạ với a = 2, b = 5, c = 1/2'
                      : 'illustrated with a = 2, b = 5, c = 1/2'
                    : undefined
                }
              />
            ))}
          </div>
        )}

        {/* Hidden teacherNote (only visible when ?teacher=1) */}
        {isTeacher && item.teacherNote && (
          <div className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-2.5 text-xs text-slate-600 dark:text-slate-300">
            <strong>Ghi chú GV:</strong> {item.teacherNote}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-5">
      {/* Progress summary */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.tab3[lang]}
          </h2>
          <div className="text-xs font-mono-num text-slate-600 dark:text-slate-300">
            {lang === 'vi'
              ? `Đã hiểu: ${totalUnderstood} / ${SGK_ITEMS.length} bài · Trắc nghiệm đúng: ${totalMcqCorrect} / 8`
              : `Understood: ${totalUnderstood} / ${SGK_ITEMS.length} · MC correct: ${totalMcqCorrect} / 8`}
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${(totalUnderstood / SGK_ITEMS.length) * 100}%` }}
          />
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div className="inline-flex rounded-lg p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {[
              { id: 'all', vi: 'Tất cả', en: 'All' },
              { id: 'trac-nghiem', vi: 'A – Trắc nghiệm', en: 'A – MC' },
              { id: 'tu-luan', vi: 'B – Tự luận', en: 'B – Written' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSectionFilter(tab.id as typeof sectionFilter)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  sectionFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'vi' ? tab.vi : tab.en}
              </button>
            ))}
          </div>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as typeof levelFilter)}
            aria-label={lang === 'vi' ? 'Lọc mức độ' : 'Filter by level'}
            className="min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="all">{lang === 'vi' ? 'Mọi mức độ' : 'All levels'}</option>
            <option value="basic">{UI_STRINGS.level_basic[lang]}</option>
            <option value="standard">{UI_STRINGS.level_standard[lang]}</option>
            <option value="advanced">{UI_STRINGS.level_advanced[lang]}</option>
          </select>

          <label className="relative flex-1 min-w-[160px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'vi' ? 'Tìm số bài (vd: 6.34)...' : 'Search exercise (e.g. 6.34)...'}
              className="w-full min-h-[40px] pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>
      </section>

      {/* Part A */}
      {partAItems.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {lang === 'vi' ? 'A – Trắc nghiệm (Bài 6.27–6.34)' : 'A – Multiple Choice (Exercises 6.27–6.34)'}
            </h3>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {UI_STRINGS.page[lang]} 25 · {lang === 'vi' ? `Đúng ${totalMcqCorrect} / 8` : `${totalMcqCorrect} / 8 correct`}
            </span>
          </div>
          <div className="space-y-4">{partAItems.map(renderCard)}</div>
        </section>
      )}

      {/* Part B */}
      {partBItems.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {lang === 'vi' ? 'B – Tự luận (Bài 6.35–6.40)' : 'B – Written Problems (Exercises 6.35–6.40)'}
            </h3>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {UI_STRINGS.page[lang]} 26
            </span>
          </div>
          <div className="space-y-4">{partBItems.map(renderCard)}</div>
        </section>
      )}

      {filtered.length === 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {lang === 'vi' ? 'Không tìm thấy bài tập phù hợp.' : 'No matching exercises found.'}
        </div>
      )}
    </div>
  );
};
