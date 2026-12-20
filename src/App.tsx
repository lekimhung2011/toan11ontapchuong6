import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  FlaskConical,
  BookText,
  ClipboardCheck,
  MessageSquare,
  ScrollText,
  Languages,
  Sun,
  Moon,
  Square,
  Volume2,
} from 'lucide-react';
import { LESSON_META, UI_STRINGS } from './data/lessonData';
import { LabToolId, Lang, NavPayload, TabId } from './types';
import { useSpeechCheck, useSpeechSynthesis } from './hooks/useSpeech';
import { runLatexToSpeechTests } from './utils/speechUtils';
import { TabTheory } from './components/TabTheory';
import { TabLab } from './components/TabLab';
import { TabTextbook } from './components/TabTextbook';
import { TabPractice } from './components/TabPractice';
import { TabTutor } from './components/TabTutor';
import { FormulaDrawer } from './components/FormulaDrawer';
import { GlossaryDrawer } from './components/GlossaryDrawer';

const LS_LANG = 'toan11_ch6_lang';
const LS_DARK = 'toan11_ch6_dark';
const LS_FONT = 'toan11_ch6_font_px';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LS_LANG);
      return saved === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LS_DARK) === '1';
    } catch {
      return false;
    }
  });

  const [fontPx, setFontPx] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem(LS_FONT));
      return v >= 14 && v <= 20 ? v : 16;
    } catch {
      return 16;
    }
  });

  const [tab, setTab] = useState<TabId>('theory');
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  // Cross-tab navigation payloads
  const [focusCanvas, setFocusCanvas] = useState<string | null>(null);
  const [labOpenTool, setLabOpenTool] = useState<LabToolId | null>(null);
  const [labPreset, setLabPreset] = useState<string | null>(null);
  const [tutorPendingPrompt, setTutorPendingPrompt] = useState<string | null>(null);
  const [tutorPendingTitle, setTutorPendingTitle] = useState<string | null>(null);

  const speech = useSpeechSynthesis();
  const speechCheck = useSpeechCheck();

  useEffect(() => {
    runLatexToSpeechTests();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LS_LANG, lang);
    } catch {
      // ignore
    }
    if (lang === 'vi') {
      setGlossaryOpen(false);
      speech.stop();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(LS_DARK, dark ? '1' : '0');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontPx}px`;
    try {
      localStorage.setItem(LS_FONT, String(fontPx));
    } catch {
      // ignore
    }
  }, [fontPx]);

  const handleNavigate = useCallback((payload: NavPayload) => {
    setTab(payload.tab);
    if (payload.canvas) setFocusCanvas(payload.canvas);
    if (payload.labTool) setLabOpenTool(payload.labTool);
    if (payload.labPreset) setLabPreset(payload.labPreset);
    if (payload.tutorPrompt) setTutorPendingPrompt(payload.tutorPrompt);
    if (payload.tutorTitle) setTutorPendingTitle(payload.tutorTitle);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navItems: Array<{ id: TabId; label: string; shortLabel: string; icon: typeof BookOpen }> = [
    { id: 'theory', label: UI_STRINGS.tab1[lang], shortLabel: lang === 'vi' ? 'Lý thuyết' : 'Theory', icon: BookOpen },
    { id: 'lab', label: UI_STRINGS.tab2[lang], shortLabel: lang === 'vi' ? 'Lab' : 'Lab', icon: FlaskConical },
    { id: 'textbook', label: UI_STRINGS.tab3[lang], shortLabel: lang === 'vi' ? 'SGK' : 'Book', icon: BookText },
    { id: 'practice', label: UI_STRINGS.tab4[lang], shortLabel: lang === 'vi' ? 'Luyện tập' : 'Quiz', icon: ClipboardCheck },
    { id: 'tutor', label: UI_STRINGS.tab5[lang], shortLabel: lang === 'vi' ? 'Gia sư' : 'Tutor', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Compact fixed top header */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand title (single line) */}
          <button
            type="button"
            onClick={() => {
              setTab('theory');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate cursor-pointer whitespace-nowrap shrink-0"
          >
            {LESSON_META.title[lang]}
          </button>

          {/* Desktop 5-tab bar */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Header controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Formulas drawer */}
            <button
              type="button"
              onClick={() => setFormulaOpen(true)}
              aria-label={UI_STRINGS.formulaSheet[lang]}
              title={UI_STRINGS.formulaSheet[lang]}
              className="inline-flex items-center gap-1 px-2.5 h-9 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{UI_STRINGS.formulaSheet[lang]}</span>
            </button>

            {/* Glossary button (ONLY in English mode) */}
            {lang === 'en' && (
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                aria-label={UI_STRINGS.glossary.en}
                title={UI_STRINGS.glossary.en}
                className="inline-flex items-center gap-1 px-2.5 h-9 text-xs font-semibold rounded-lg border border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Glossary</span>
              </button>
            )}

            {/* VI | EN toggle */}
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
              aria-label="Toggle language Vietnamese / English"
              className="px-2.5 h-9 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'vi' ? 'VI' : 'EN'}
              <span className="text-slate-400 font-normal mx-1">|</span>
              <span className="text-slate-400 font-normal">{lang === 'vi' ? 'EN' : 'VI'}</span>
            </button>

            {/* Font size A- / A+ (hidden on very narrow screens to preserve header width) */}
            <div className="hidden sm:inline-flex items-center h-9 rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setFontPx((p) => Math.max(14, p - 1))}
                aria-label="Decrease font size"
                className="px-2 h-full text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                A−
              </button>
              <button
                type="button"
                onClick={() => setFontPx((p) => Math.min(20, p + 1))}
                aria-label="Increase font size"
                className="px-2 h-full text-xs font-semibold border-l border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                A+
              </button>
            </div>

            {/* Light / Dark mode */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* EN Speech playback bar (only visible when speaking in EN mode) */}
      {lang === 'en' && speech.speakingId && (
        <div className="no-print sticky top-14 z-30 border-b border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/90 px-4 py-2">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-blue-900 dark:text-blue-200 font-medium">
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>
                Reading {speech.activeSegmentIdx + 1} / {Math.max(1, speech.totalSegments)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {[0.8, 1.0, 1.2].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => speech.setRate(r)}
                  className={`px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                    speech.rate === r
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {r}×
                </button>
              ))}
              <button
                type="button"
                onClick={speech.stop}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
                Stop
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="no-print flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 pb-24 md:pb-8">
        {tab === 'theory' && (
          <TabTheory
            lang={lang}
            speech={speech}
            focusCanvas={focusCanvas}
            onClearFocus={() => setFocusCanvas(null)}
          />
        )}
        {tab === 'lab' && (
          <TabLab
            lang={lang}
            openTool={labOpenTool}
            preset={labPreset}
            onClearPreset={() => {
              setLabOpenTool(null);
              setLabPreset(null);
            }}
          />
        )}
        {tab === 'textbook' && (
          <TabTextbook lang={lang} speech={speech} onNavigate={handleNavigate} />
        )}
        {tab === 'practice' && <TabPractice lang={lang} speech={speech} />}
        {tab === 'tutor' && (
          <TabTutor
            lang={lang}
            pendingPrompt={tutorPendingPrompt}
            pendingTitle={tutorPendingTitle}
            onConsumePending={() => {
              setTutorPendingPrompt(null);
              setTutorPendingTitle(null);
            }}
          />
        )}
      </main>

      {/* Mobile bottom tab navigation (<= 15% viewport height combined with header) */}
      <nav
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 h-14">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                  active
                    ? 'text-blue-700 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full px-0.5">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Key Formulas Drawer */}
      <FormulaDrawer
        open={formulaOpen}
        onClose={() => setFormulaOpen(false)}
        lang={lang}
        speakingId={speech.speakingId}
        onSpeak={(id, text) => speech.speakSingle(id, text)}
        onStop={speech.stop}
      />

      {/* Glossary Drawer (English mode only) */}
      {lang === 'en' && (
        <GlossaryDrawer
          open={glossaryOpen}
          onClose={() => setGlossaryOpen(false)}
          speakingId={speech.speakingId}
          rate={speech.rate}
          setRate={speech.setRate}
          onSpeak={(id, text, customRate) => speech.speakSingle(id, text, customRate)}
          onStop={speech.stop}
          speechCheck={speechCheck}
        />
      )}
    </div>
  );
}
