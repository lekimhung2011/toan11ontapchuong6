import React, { useMemo, useState } from 'react';
import { X, Search, Volume2, Square, Mic, ChevronDown, ChevronUp } from 'lucide-react';
import { FORMULA_READING, GLOSSARY, GlossaryEntry, UI_STRINGS } from '../data/lessonData';
import { normalizeIpa, PronunciationResult, stripVietnameseDiacritics } from '../utils/speechUtils';
import { MathFormula } from './RichText';

const QUICK_PHRASES = [
  'Which statement is false?',
  'Which statement is true?',
  'Choose the correct answer.',
  'Express the result in terms of a and b.',
  'Find the domain of the function.',
  'Solve the equation.',
  'Round the result to two decimal places.',
  'After how many years is the value only half?',
];

interface SpeechCheckApi {
  supported: boolean;
  listeningId: string | null;
  results: Record<string, PronunciationResult>;
  errorMsg: Record<string, string>;
  startCheck: (id: string, expected: string) => void;
  stopListening: () => void;
}

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
  speakingId: string | null;
  rate: number;
  setRate: (r: number) => void;
  onSpeak: (id: string, text: string, customRate?: number) => void;
  onStop: () => void;
  speechCheck: SpeechCheckApi;
}

const CheckResultBox: React.FC<{ res?: PronunciationResult; err?: string }> = ({ res, err }) => {
  if (err) {
    return (
      <div className="mt-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-2.5 text-xs text-amber-800 dark:text-amber-300">
        {err}
      </div>
    );
  }
  if (!res) return null;
  return (
    <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-2.5 space-y-1.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-slate-900 dark:text-slate-100">
          Match: <span className="font-mono-num">{res.score}%</span>{' '}
          {res.score >= 80 && <span className="text-emerald-700 dark:text-emerald-400">· Great! ✓</span>}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {res.diff.map((w, idx) => (
          <span
            key={idx}
            className={`px-1.5 py-0.5 rounded font-medium ${
              w.matched
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                : 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300'
            }`}
          >
            {w.matched ? '✓ ' : '✗ '}
            {w.word}
          </span>
        ))}
      </div>
      <div className="text-slate-600 dark:text-slate-400 wrap-anywhere">
        You said: “{res.heard}”
      </div>
    </div>
  );
};

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({
  open,
  onClose,
  speakingId,
  rate,
  setRate,
  onSpeak,
  onStop,
  speechCheck,
}) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | 'review' | 'models' | 'tasks'>('all');
  const [expandedTerms, setExpandedTerms] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = stripVietnameseDiacritics(query.trim());
    return GLOSSARY.filter((entry) => {
      if (cat !== 'all' && entry.cat !== cat) return false;
      if (!q) return true;
      const hay = stripVietnameseDiacritics(`${entry.term} ${entry.vi}`);
      return hay.includes(q);
    });
  }, [query, cat]);

  if (!open) return null;

  const renderTermCard = (entry: GlossaryEntry) => {
    const id = `gl-${entry.term.replace(/\s+/g, '-')}`;
    const isSpeaking = speakingId === id;
    const isListening = speechCheck.listeningId === id;
    const isExp = Boolean(expandedTerms[entry.term]);
    const exSpeakId = `${id}-ex`;
    const isSpeakingEx = speakingId === exSpeakId;

    return (
      <article
        key={entry.term}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
      >
        {/* 1. English term (click to expand example) */}
        <button
          type="button"
          onClick={() => setExpandedTerms((prev) => ({ ...prev, [entry.term]: !prev[entry.term] }))}
          className="w-full flex items-start justify-between gap-2 text-left cursor-pointer"
        >
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-slate-400">English term</span>
            <span className="block text-lg font-bold text-slate-900 dark:text-slate-50 wrap-anywhere">
              {entry.term}
            </span>
          </div>
          {isExp ? (
            <ChevronUp className="w-4 h-4 shrink-0 mt-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 shrink-0 mt-4 text-slate-400" />
          )}
        </button>

        {/* 2. IPA */}
        <div className="text-sm text-blue-700 dark:text-blue-300">
          <span className="text-[11px] font-medium text-slate-400 mr-2">IPA:</span>
          <span className="ipa" lang="en-fonipa">
            {normalizeIpa(entry.ipa)}
          </span>
        </div>

        {/* 3. Vietnamese phonetic guide */}
        <div className="text-sm text-slate-700 dark:text-slate-300 wrap-anywhere">
          <span className="text-[11px] font-medium text-slate-400 mr-2">Cách đọc bồi:</span>
          <span>{entry.viRead}</span>
        </div>

        {/* 4. Vietnamese meaning */}
        <div className="text-sm font-medium text-slate-800 dark:text-slate-100 wrap-anywhere">
          <span className="text-[11px] font-medium text-slate-400 mr-2">Tiếng Việt:</span>
          <span>{entry.vi}</span>
        </div>

        {/* Expanded example */}
        {isExp && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-2 text-sm">
            <div className="text-slate-800 dark:text-slate-100 wrap-anywhere">{entry.example}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 wrap-anywhere">{entry.exampleVi}</div>
            <button
              type="button"
              onClick={() => (isSpeakingEx ? onStop() : onSpeak(exSpeakId, entry.example, rate))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 cursor-pointer"
            >
              {isSpeakingEx ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
              {isSpeakingEx ? 'Stop' : 'Listen to example'}
            </button>
          </div>
        )}

        {/* 5. Listen button (>= 44px) & 6. Read to check button (>= 44px) */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            type="button"
            onClick={() => (isSpeaking ? onStop() : onSpeak(id, entry.term, rate))}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            {isSpeaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
            {isSpeaking ? 'Stop' : 'Listen'}
          </button>

          {speechCheck.supported && (
            <button
              type="button"
              onClick={() => speechCheck.startCheck(id, entry.term)}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-sm font-semibold rounded-lg border cursor-pointer transition-colors ${
                isListening
                  ? 'border-red-500 bg-red-600 text-white'
                  : 'border-blue-600 bg-blue-700 hover:bg-blue-800 text-white'
              }`}
            >
              <Mic className="w-4 h-4" />
              {isListening ? 'Listening… Tap to stop' : 'Read to check'}
            </button>
          )}
        </div>

        <CheckResultBox res={speechCheck.results[id]} err={speechCheck.errorMsg[id]} />
      </article>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 flex flex-col w-full sm:max-w-2xl h-full bg-slate-50 dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-xl"
        role="dialog"
        aria-label={UI_STRINGS.glossary.en}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.glossary.en}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {GLOSSARY.length} terms · Formula reading · Quick phrases
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-600 overflow-hidden text-xs">
              <button
                type="button"
                onClick={() => setRate(0.8)}
                className={`px-2.5 py-1.5 min-h-[36px] cursor-pointer ${
                  rate === 0.8 ? 'bg-blue-700 text-white' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                0.8×
              </button>
              <button
                type="button"
                onClick={() => setRate(1.0)}
                className={`px-2.5 py-1.5 min-h-[36px] cursor-pointer ${
                  rate === 1.0 ? 'bg-blue-700 text-white' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                1.0×
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close glossary"
              className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {!speechCheck.supported && (
            <div className="rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300">
              {UI_STRINGS.speechUnsupported.en}
            </div>
          )}

          {/* Search & category filters */}
          <div className="space-y-2.5">
            <label className="relative block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search English or Vietnamese (no accents needed)..."
                className="w-full min-h-[44px] pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: `All (${GLOSSARY.length})` },
                { id: 'review', label: 'Review' },
                { id: 'models', label: 'Models' },
                { id: 'tasks', label: 'Tasks' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCat(c.id as typeof cat)}
                  className={`px-3 py-1.5 min-h-[38px] text-xs font-semibold rounded-lg border cursor-pointer ${
                    cat === c.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Term cards (strictly single-column vertical list, NO table!) */}
          <section className="space-y-3">
            {filtered.map(renderTermCard)}
            {filtered.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-6">No matching terms.</p>
            )}
          </section>

          {/* Reading formulas aloud */}
          <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Reading formulas aloud
            </h3>
            <div className="space-y-3">
              {FORMULA_READING.map((item, idx) => {
                const id = `fr-${idx}`;
                const isSpeaking = speakingId === id;
                const isListening = speechCheck.listeningId === id;
                return (
                  <article
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
                  >
                    <div className="text-slate-900 dark:text-slate-100">
                      <MathFormula tex={item.tex} display />
                    </div>
                    <div className="text-sm font-medium text-blue-700 dark:text-blue-300 wrap-anywhere">
                      {item.say}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 wrap-anywhere">
                      {item.vi}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => (isSpeaking ? onStop() : onSpeak(id, item.say, rate))}
                        className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer"
                      >
                        {isSpeaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
                        {isSpeaking ? 'Stop' : 'Listen'}
                      </button>
                      {speechCheck.supported && (
                        <button
                          type="button"
                          onClick={() => speechCheck.startCheck(id, item.say)}
                          className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] text-sm font-semibold rounded-lg border cursor-pointer ${
                            isListening
                              ? 'border-red-500 bg-red-600 text-white'
                              : 'border-blue-600 bg-blue-700 text-white'
                          }`}
                        >
                          <Mic className="w-4 h-4" />
                          {isListening ? 'Listening…' : 'Read to check'}
                        </button>
                      )}
                    </div>
                    <CheckResultBox res={speechCheck.results[id]} err={speechCheck.errorMsg[id]} />
                  </article>
                );
              })}
            </div>
          </section>

          {/* Quick phrases */}
          <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Quick phrases
            </h3>
            <div className="space-y-3">
              {QUICK_PHRASES.map((phrase, idx) => {
                const id = `qp-${idx}`;
                const isSpeaking = speakingId === id;
                const isListening = speechCheck.listeningId === id;
                return (
                  <article
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 wrap-anywhere">
                      {phrase}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() => (isSpeaking ? onStop() : onSpeak(id, phrase, rate))}
                        className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer"
                      >
                        {isSpeaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
                        {isSpeaking ? 'Stop' : 'Listen'}
                      </button>
                      {speechCheck.supported && (
                        <button
                          type="button"
                          onClick={() => speechCheck.startCheck(id, phrase)}
                          className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] text-sm font-semibold rounded-lg border cursor-pointer ${
                            isListening
                              ? 'border-red-500 bg-red-600 text-white'
                              : 'border-blue-600 bg-blue-700 text-white'
                          }`}
                        >
                          <Mic className="w-4 h-4" />
                          {isListening ? 'Listening…' : 'Read to check'}
                        </button>
                      )}
                    </div>
                    <CheckResultBox res={speechCheck.results[id]} err={speechCheck.errorMsg[id]} />
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
};
