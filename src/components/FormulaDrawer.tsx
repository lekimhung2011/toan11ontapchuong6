import React, { useState } from 'react';
import { X, Copy, Check, Printer, Volume2, Square } from 'lucide-react';
import { FORMULA_SHEET, UI_STRINGS } from '../data/lessonData';
import { Lang } from '../types';
import { richTextToSpeechParagraphs } from '../utils/speechUtils';
import { MathFormula, RichText } from './RichText';

interface FormulaDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
  onStop: () => void;
}

export const FormulaDrawer: React.FC<FormulaDrawerProps> = ({
  open,
  onClose,
  lang,
  speakingId,
  onSpeak,
  onStop,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const copyTex = async (id: string, tex: string) => {
    try {
      await navigator.clipboard.writeText(tex);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] no-print"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="print-only-sheet relative z-10 flex flex-col w-full max-w-xl h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-xl"
        role="dialog"
        aria-label={UI_STRINGS.formulaSheet[lang]}
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.formulaSheet[lang]}
          </h2>
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'vi' ? 'In / Lưu PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'vi' ? 'Đóng' : 'Close'}
              className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {FORMULA_SHEET.map((grp, gIdx) => (
            <section
              key={gIdx}
              className="print-group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-3.5 space-y-3"
            >
              <h3 className="text-sm font-bold text-blue-700 dark:text-blue-400">
                {grp.group[lang]}
              </h3>
              <div className="divide-y divide-slate-200/80 dark:divide-slate-700/80">
                {grp.rows.map((row, rIdx) => {
                  const id = `fd-${gIdx}-${rIdx}`;
                  const tex = row.tex[lang];
                  const isSpeaking = speakingId === id;
                  const speakName = richTextToSpeechParagraphs(row.name.en).map((p) => p.spoken).join(' ');
                  return (
                    <div key={rIdx} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          <RichText text={row.name[lang]} inline />
                        </div>
                        <div className="flex items-center gap-1.5 no-print shrink-0">
                          {lang === 'en' && (
                            <button
                              type="button"
                              onClick={() => (isSpeaking ? onStop() : onSpeak(id, speakName))}
                              aria-label="Listen to formula name"
                              className="p-1.5 min-h-[32px] min-w-[32px] flex items-center justify-center rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 cursor-pointer"
                            >
                              {isSpeaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => copyTex(id, tex)}
                            className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] text-xs rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            {copiedId === id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedId === id ? (lang === 'vi' ? 'Đã chép' : 'Copied') : 'LaTeX'}</span>
                          </button>
                        </div>
                      </div>
                      <MathFormula tex={tex} display />
                      {row.note[lang] && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          <RichText text={row.note[lang]} inline />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
};
