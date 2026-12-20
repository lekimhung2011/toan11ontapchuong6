import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Plus,
  Trash2,
  Download,
  Copy,
  Check,
  History,
  X,
  Edit3,
  BookOpen,
} from 'lucide-react';
import { SGK_ITEMS, TUTOR_CONTEXT, UI_STRINGS } from '../data/lessonData';
import { Lang } from '../types';
import { convertUserMathToLatex } from '../utils/speechUtils';
import { RichText } from './RichText';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  ts: number;
}

interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  hintTurnsUsed: number;
  messages: ChatMsg[];
}

const LS_KEY = 'toan11_ch6_ai_tutor_conversations_v1';

const SYMBOLS = [
  { label: 'xⁿ', insert: '^{}' },
  { label: 'xₙ', insert: '_{}' },
  { label: 'a/b', insert: '\\dfrac{}{}' },
  { label: '√', insert: '\\sqrt{}' },
  { label: 'logₐ', insert: '\\log_{a} ' },
  { label: 'log', insert: '\\log ' },
  { label: 'ln', insert: '\\ln ' },
  { label: 'e', insert: 'e' },
  { label: 'α', insert: '\\alpha' },
  { label: '≈', insert: '\\approx' },
  { label: '≥', insert: '\\ge' },
  { label: '≤', insert: '\\le' },
  { label: '≠', insert: '\\ne' },
  { label: '⇔', insert: '\\iff' },
  { label: '⇒', insert: '\\Rightarrow' },
  { label: '∈', insert: '\\in' },
  { label: 'ℝ', insert: '\\mathbb{R}' },
  { label: '∞', insert: '\\infty' },
  { label: 'lim', insert: '\\lim_{x \\to +\\infty}' },
  { label: '| |', insert: '| |' },
  { label: '×', insert: '\\times' },
  { label: '·', insert: '\\cdot' },
  { label: '( )', insert: '( )' },
  { label: '{ }', insert: '\\{\\}' },
];

const CHIPS = {
  vi: [
    'Khi nào dùng đổi cơ số?',
    'Cách so sánh cơ số từ đồ thị',
    'Cách tìm tập xác định của hàm có căn và lôgarit',
    'Cách làm bài lạm phát (6.38)',
    'Giúp mình làm bài 6.35',
  ],
  en: [
    'When do I use change of base?',
    'How do I compare bases from graphs?',
    'How do I find the domain with roots and logs?',
    'How do I solve the inflation problem (6.38)?',
    'Help me with Exercise 6.35',
  ],
};

function loadConvs(): Conversation[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Conversation[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveConvs(list: Conversation[]) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

interface TabTutorProps {
  lang: Lang;
  pendingPrompt?: string | null;
  pendingTitle?: string | null;
  onConsumePending?: () => void;
}

export const TabTutor: React.FC<TabTutorProps> = ({
  lang,
  pendingPrompt,
  pendingTitle,
  onConsumePending,
}) => {
  const [convs, setConvs] = useState<Conversation[]>(() => loadConvs());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const list = loadConvs();
    return list[0]?.id ?? null;
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [selectedExId, setSelectedExId] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeConv = useMemo(
    () => convs.find((c) => c.id === activeId) ?? null,
    [convs, activeId]
  );

  useEffect(() => {
    saveConvs(convs);
  }, [convs]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, loading]);

  const sendMessage = async (textRaw: string, revealFullSolution = false, customTitle?: string) => {
    const trimmed = textRaw.trim();
    if (!trimmed || loading) return;

    const converted = convertUserMathToLatex(trimmed);
    const userMsg: ChatMsg = {
      id: `m-${Date.now()}-u`,
      role: 'user',
      content: converted,
      ts: Date.now(),
    };

    let targetId = activeId;
    let nextConvs = [...convs];
    let targetConv = targetId ? nextConvs.find((c) => c.id === targetId) : undefined;

    if (!targetConv) {
      targetId = `c-${Date.now()}`;
      targetConv = {
        id: targetId,
        title: (customTitle || trimmed).slice(0, 46),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        hintTurnsUsed: 0,
        messages: [],
      };
      nextConvs = [targetConv, ...nextConvs];
      setActiveId(targetId);
    }

    const updatedConv: Conversation = {
      ...targetConv,
      updatedAt: Date.now(),
      messages: [...targetConv.messages, userMsg],
    };

    nextConvs = nextConvs.map((c) => (c.id === targetId ? updatedConv : c));
    setConvs(nextConvs);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedConv.messages.map((m) => ({ role: m.role, content: m.content })),
          lang,
          scope: TUTOR_CONTEXT.scope[lang],
          outOfScopeNote: TUTOR_CONTEXT.outOfScopeNote[lang],
          revealFullSolution,
          hintTurnsUsed: updatedConv.hintTurnsUsed,
        }),
      });
      const data = (await resp.json()) as { reply?: string; error?: string };
      if (!resp.ok || !data.reply) {
        throw new Error(
          data.error ||
            (lang === 'vi' ? 'Không thể nhận phản hồi. Vui lòng thử lại.' : 'Could not get a reply. Please try again.')
        );
      }

      const botMsg: ChatMsg = {
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        content: data.reply,
        ts: Date.now(),
      };

      setConvs((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? {
                ...c,
                updatedAt: Date.now(),
                hintTurnsUsed: revealFullSolution ? c.hintTurnsUsed : c.hintTurnsUsed + 1,
                messages: [...c.messages, botMsg],
              }
            : c
        )
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : lang === 'vi'
          ? 'Lỗi kết nối. Các tab khác vẫn dùng bình thường.'
          : 'Connection error. All other tabs still work normally.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      setActiveId(null);
      sendMessage(pendingPrompt, false, pendingTitle || undefined);
      if (onConsumePending) onConsumePending();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const insertSymbol = (sym: string) => {
    const el = textareaRef.current;
    if (!el) {
      setInput((prev) => prev + sym);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = input.slice(0, start) + sym + input.slice(end);
    setInput(next);
    requestAnimationFrame(() => {
      el.focus();
      const braceIdx = sym.indexOf('{}');
      const caret = braceIdx >= 0 ? start + braceIdx + 1 : start + sym.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const askSelectedExercise = () => {
    const item = SGK_ITEMS.find((x) => x.id === selectedExId);
    if (!item) return;
    const opts = item.mcq
      ? '\n' + item.mcq.options.map((o, i) => `${['A', 'B', 'C', 'D'][i]}. ${o[lang]}`).join('\n')
      : '';
    const prompt =
      lang === 'vi'
        ? `Giúp mình làm ${item.name.vi}:\n${item.problem.vi}${opts}`
        : `Help me solve ${item.name.en}:\n${item.problem.en}${opts}`;
    setSelectedExId('');
    setActiveId(null);
    sendMessage(prompt, false, item.name[lang]);
  };

  const copyMsg = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  const exportTxt = (conv: Conversation) => {
    const lines = [
      conv.title,
      new Date(conv.createdAt).toLocaleString(),
      '----------------------------------------',
      ...conv.messages.map((m) => `${m.role === 'user' ? 'Student' : 'AI Tutor'}: ${m.content}`),
    ];
    const blob = new Blob([lines.join('\n\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tutor-${conv.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteConv = (id: string) => {
    setConvs((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeId === id) setActiveId(next[0]?.id ?? null);
      return next;
    });
  };

  const groupedConvs = useMemo(() => {
    const map: Record<string, Conversation[]> = {};
    [...convs]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .forEach((c) => {
        const key = new Date(c.updatedAt).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US');
        if (!map[key]) map[key] = [];
        map[key].push(c);
      });
    return Object.entries(map);
  }, [convs, lang]);

  const previewHasMath = input.includes('$') || /logb\(|ln\(|\\/.test(input);
  const previewText = useMemo(() => {
    if (!previewHasMath) return '';
    if (input.includes('$')) return input;
    return `$${convertUserMathToLatex(input)}$`;
  }, [input, previewHasMath]);

  const historySidebarContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 p-3 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            setActiveId(null);
            setError(null);
            setDrawerOpen(false);
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {lang === 'vi' ? 'Cuộc trò chuyện mới' : 'New chat'}
        </button>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-2 min-h-[40px] min-w-[40px] rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
          aria-label="Close history"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {groupedConvs.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-6">
            {lang === 'vi' ? 'Chưa có lịch sử hội thoại.' : 'No saved chats yet.'}
          </p>
        )}
        {groupedConvs.map(([dateLabel, items]) => (
          <div key={dateLabel} className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-400 px-1">{dateLabel}</div>
            {items.map((c) => (
              <div
                key={c.id}
                className={`rounded-lg border p-2 text-xs transition-colors ${
                  c.id === activeId
                    ? 'border-blue-400 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                {renamingId === c.id ? (
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={renameText}
                      onChange={(e) => setRenameText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          setConvs((prev) =>
                            prev.map((x) => (x.id === c.id ? { ...x, title: renameText.trim() || x.title } : x))
                          );
                          setRenamingId(null);
                        }
                      }}
                      className="flex-1 min-w-0 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setConvs((prev) =>
                          prev.map((x) => (x.id === c.id ? { ...x, title: renameText.trim() || x.title } : x))
                        );
                        setRenamingId(null);
                      }}
                      className="px-2 py-1 rounded bg-blue-700 text-white cursor-pointer"
                    >
                      OK
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(c.id);
                      setDrawerOpen(false);
                    }}
                    className="w-full text-left font-medium text-slate-800 dark:text-slate-100 truncate cursor-pointer"
                  >
                    {c.title}
                  </button>
                )}
                <div className="flex items-center justify-end gap-1 mt-1.5">
                  <button
                    type="button"
                    aria-label="Rename"
                    onClick={() => {
                      setRenamingId(c.id);
                      setRenameText(c.title);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Export .txt"
                    onClick={() => exportTxt(c)}
                    className="p-1 text-slate-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete"
                    onClick={() => deleteConv(c.id)}
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {convs.length > 0 && (
        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          {!confirmClearAll ? (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="w-full px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            >
              {lang === 'vi' ? 'Xoá tất cả lịch sử' : 'Clear all history'}
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setConvs([]);
                  setActiveId(null);
                  setConfirmClearAll(false);
                }}
                className="flex-1 py-1.5 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
              >
                {lang === 'vi' ? 'Xác nhận xoá' : 'Confirm delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="flex-1 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
              >
                {lang === 'vi' ? 'Huỷ' : 'Cancel'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 min-h-[580px]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {historySidebarContent}
      </aside>

      {/* Mobile history drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-slate-900 shadow-xl">
            {historySidebarContent}
          </aside>
        </div>
      )}

      {/* Main chat pane */}
      <section className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {/* Chat header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Lịch sử' : 'History'}
            </button>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.tab5[lang]}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedExId}
              onChange={(e) => setSelectedExId(e.target.value)}
              aria-label={lang === 'vi' ? 'Chọn bài SGK' : 'Pick textbook exercise'}
              className="max-w-[160px] min-h-[36px] px-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-xs"
            >
              <option value="">{lang === 'vi' ? 'Chọn bài SGK…' : 'Pick exercise…'}</option>
              {SGK_ITEMS.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.name[lang]}
                </option>
              ))}
            </select>
            {selectedExId && (
              <button
                type="button"
                onClick={askSelectedExercise}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg bg-blue-700 text-white cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                {lang === 'vi' ? 'Hỏi' : 'Ask'}
              </button>
            )}
          </div>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px] max-h-[520px]">
          {!activeConv || activeConv.messages.length === 0 ? (
            <div className="space-y-4 py-6">
              <div className="text-center space-y-1">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {lang === 'vi'
                    ? 'Hỏi gia sư về Bài tập cuối chương VI'
                    : 'Ask your tutor about Chapter VI exercises'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'vi'
                    ? 'Gia sư sẽ gợi mở từng bước trước khi đưa lời giải đầy đủ.'
                    : 'The tutor guides you step-by-step before giving the full solution.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {CHIPS[lang].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip)}
                    className="px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeConv.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-xl px-4 py-3 text-sm space-y-1.5 ${
                    msg.role === 'user'
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className={msg.role === 'user' ? '[&_.katex]:text-white' : ''}>
                    <RichText text={msg.content} />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => copyMsg(msg.id, msg.content)}
                      className={`inline-flex items-center gap-1 text-[11px] cursor-pointer ${
                        msg.role === 'user' ? 'text-blue-100 hover:text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedId === msg.id ? (lang === 'vi' ? 'Đã chép' : 'Copied') : lang === 'vi' ? 'Sao chép' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Gia sư đang soạn gợi ý…' : 'Tutor is writing…'}
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="font-semibold underline cursor-pointer shrink-0"
              >
                {lang === 'vi' ? 'Đóng' : 'Dismiss'}
              </button>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Full solution quick action */}
        {activeConv && activeConv.messages.length > 0 && !loading && (
          <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex justify-end">
            <button
              type="button"
              onClick={() =>
                sendMessage(
                  lang === 'vi' ? 'Cho mình xem lời giải đầy đủ nhé.' : 'Please show me the full solution.',
                  true
                )
              }
              className="px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 hover:bg-blue-50 cursor-pointer"
            >
              {lang === 'vi' ? 'Cho mình xem lời giải' : 'Show me the full solution'}
            </button>
          </div>
        )}

        {/* Math symbol toolbar */}
        <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 overflow-x-auto">
          <div className="flex items-center gap-1 min-w-max">
            {SYMBOLS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => insertSymbol(s.insert)}
                className="px-2 py-1 min-h-[32px] min-w-[32px] text-xs font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live KaTeX preview */}
        {previewHasMath && (
          <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-blue-50/50 dark:bg-blue-950/20 text-xs text-slate-700 dark:text-slate-200">
            <span className="font-semibold text-blue-700 dark:text-blue-300 mr-2">
              {lang === 'vi' ? 'Xem trước:' : 'Preview:'}
            </span>
            <RichText text={previewText} inline />
          </div>
        )}

        {/* Input box */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-end gap-2">
          <textarea
            ref={textareaRef}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder={
              lang === 'vi'
                ? 'Nhập câu hỏi (vd: logb(2, 8), e^(t*r), x>=2 hoặc dùng $...$)...'
                : 'Type your question (e.g. logb(2, 8), e^(t*r), x>=2 or use $...$)...'
            }
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="button"
            disabled={loading || !input.trim()}
            onClick={() => sendMessage(input)}
            aria-label={lang === 'vi' ? 'Gửi' : 'Send'}
            className="px-4 py-2.5 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
