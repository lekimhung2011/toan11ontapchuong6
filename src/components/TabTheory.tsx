import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Volume2, Square, Copy, Check } from 'lucide-react';
import { FORMULA_SHEET, LESSON_META, THEORY_SECTIONS, UI_STRINGS } from '../data/lessonData';
import { Lang } from '../types';
import { richTextToSpeechParagraphs } from '../utils/speechUtils';
import { MathFormula, RichText } from './RichText';
import {
  EqIneqRecapCanvas,
  GraphBasesCanvas,
  LogCheckCanvas,
  PowerCheckCanvas,
} from './TheoryCanvases';

interface SpeechControls {
  speakingId: string | null;
  activeSegmentIdx: number;
  totalSegments: number;
  rate: number;
  setRate: (r: number) => void;
  speakSequence: (id: string, segs: string[]) => void;
  stop: () => void;
}

interface TabTheoryProps {
  lang: Lang;
  speech: SpeechControls;
  focusCanvas?: string | null;
  onClearFocus?: () => void;
}

export const TabTheory: React.FC<TabTheoryProps> = ({ lang, speech, focusCanvas, onClearFocus }) => {
  const [introOpen, setIntroOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({ 0: true });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!focusCanvas) return;
    const el = document.getElementById(`canvas-${focusCanvas}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (onClearFocus) onClearFocus();
  }, [focusCanvas, onClearFocus]);

  const copyTex = async (key: string, tex: string) => {
    try {
      await navigator.clipboard.writeText(tex);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro block */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {LESSON_META.chapter[lang]}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {LESSON_META.book[lang]}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            {LESSON_META.title[lang]}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div>
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              {lang === 'vi' ? 'Thuật ngữ trọng tâm' : 'Key terms'}
            </h2>
            <p className="text-slate-800 dark:text-slate-200 math-prose">
              {LESSON_META.terms.map((t) => t[lang]).join(' · ')}
            </p>
          </div>
          <div>
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              {lang === 'vi' ? 'Kiến thức – kĩ năng' : 'Knowledge & skills'}
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300 math-prose">
              {LESSON_META.skills.map((sk, idx) => (
                <li key={idx}>{sk[lang]}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setIntroOpen((o) => !o)}
            className="flex items-center justify-between w-full min-h-[42px] text-left text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
          >
            <span>{lang === 'vi' ? 'Hướng dẫn cách làm bài' : 'How to use this review'}</span>
            {introOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {introOpen && (
            <div className="mt-2 text-sm text-slate-700 dark:text-slate-300 math-prose">
              <RichText text={LESSON_META.openingQuestion[lang]} />
            </div>
          )}
        </div>
      </section>

      {/* Formula sheet accordion (5 groups, first open by default) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.formulaSheet[lang]}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi' ? '5 nhóm · Nhấn để mở/đóng' : '5 groups · Click to toggle'}
          </span>
        </div>

        <div className="space-y-2.5">
          {FORMULA_SHEET.map((grp, gIdx) => {
            const isOpen = Boolean(openGroups[gIdx]);
            return (
              <div
                key={gIdx}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenGroups((prev) => ({ ...prev, [gIdx]: !prev[gIdx] }))}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 min-h-[48px] text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {grp.group[lang]}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
                    {grp.rows.map((row, rIdx) => {
                      const cKey = `${gIdx}-${rIdx}`;
                      const tex = row.tex[lang];
                      return (
                        <div key={rIdx} className="px-4 py-3 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                              <RichText text={row.name[lang]} inline />
                            </div>
                            <button
                              type="button"
                              onClick={() => copyTex(cKey, tex)}
                              aria-label={lang === 'vi' ? 'Sao chép LaTeX' : 'Copy LaTeX'}
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-blue-700 dark:hover:text-blue-300 rounded cursor-pointer shrink-0"
                            >
                              {copiedKey === cKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedKey === cKey ? (lang === 'vi' ? 'Đã chép' : 'Copied') : 'LaTeX'}</span>
                            </button>
                          </div>
                          <div className="text-slate-900 dark:text-slate-100">
                            <MathFormula tex={tex} display />
                          </div>
                          {row.note[lang] && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 math-prose">
                              <RichText text={row.note[lang]} inline />
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Review sections */}
      <section className="space-y-5">
        {THEORY_SECTIONS.map((sec) => {
          const speechId = `theory-${sec.id}`;
          const isSpeaking = speech.speakingId === speechId;
          const allTextEn = [
            sec.title.en,
            sec.simple.en,
            ...sec.theory.map((t) => t.en),
            sec.pitfall.en,
          ].join('\n');

          const handleListen = () => {
            const paras = richTextToSpeechParagraphs(allTextEn).map((p) => p.spoken);
            speech.speakSequence(speechId, paras);
          };

          return (
            <article
              key={sec.id}
              id={`canvas-${sec.canvas}`}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 scroll-mt-24"
            >
              {/* (1) Title + source lesson */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
                    {sec.pages}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {sec.title[lang]}
                  </h2>
                </div>
                {lang === 'en' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={isSpeaking ? speech.stop : handleListen}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      {isSpeaking ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                      {isSpeaking ? UI_STRINGS.stop.en : UI_STRINGS.listen.en}
                    </button>
                  </div>
                )}
              </div>

              {/* (2) Quick idea */}
              <div className="rounded-lg border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-3.5">
                <div className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-1">
                  {UI_STRINGS.simple[lang]}
                </div>
                <div className="text-sm text-slate-800 dark:text-slate-100">
                  <RichText text={sec.simple[lang]} />
                </div>
              </div>

              {/* (3) Theory list */}
              <div className="space-y-3 text-sm sm:text-[15px] text-slate-800 dark:text-slate-200">
                {sec.theory.map((block, bIdx) => (
                  <div key={bIdx}>
                    <RichText text={block[lang]} />
                  </div>
                ))}
              </div>

              {/* (4) Pitfall */}
              <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3.5">
                <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1">
                  {UI_STRINGS.pitfall[lang]}
                </div>
                <div className="text-sm text-slate-800 dark:text-slate-100">
                  <RichText text={sec.pitfall[lang]} />
                </div>
              </div>

              {/* (5) Interactive Canvas */}
              {sec.canvas === 'power-check' && <PowerCheckCanvas lang={lang} />}
              {sec.canvas === 'log-check' && <LogCheckCanvas lang={lang} />}
              {sec.canvas === 'graph-bases' && <GraphBasesCanvas lang={lang} />}
              {sec.canvas === 'eq-ineq-recap' && <EqIneqRecapCanvas lang={lang} />}
            </article>
          );
        })}
      </section>
    </div>
  );
};
