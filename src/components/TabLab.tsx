import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Check, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { LabToolId, Lang } from '../types';
import { evalExpr, formatNum, IdentityCheckResult, verifyIdentity } from '../utils/mathEval';
import { MathFormula, RichText } from './RichText';

interface TabLabProps {
  lang: Lang;
  openTool?: LabToolId | null;
  preset?: string | null;
  onClearPreset?: () => void;
}

const CopyLatexBtn: React.FC<{ tex: string; lang: Lang }> = ({ tex, lang }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[34px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? (lang === 'vi' ? 'Đã chép' : 'Copied') : lang === 'vi' ? 'Chép công thức' : 'Copy LaTeX'}
    </button>
  );
};

// =========================================================================
// TOOL (a): Numeric Identity Verifier
// =========================================================================
const IDENTITY_PRESETS = [
  { id: '627', label: '6.27 (B sai)', lhs: 'x^alpha * y^beta', rhs: '(x*y)^(alpha + beta)' },
  { id: '629', label: '6.29 (B đúng)', lhs: 'logb(a, a^3 * b^2)', rhs: '3 + 2*logb(a, b)' },
  { id: '630', label: '6.30 (C sai)', lhs: 'logb(a, 1/x)', rhs: '1 / logb(a, x)' },
  { id: '635', label: '6.35 (B = 3)', lhs: 'logb(a, (a^2 * root(3, a) * root(5, a^4)) / root(4, a)) + a^(2*logb(a, sqrt(105)/30))', rhs: '3' },
];

const IdentityTool: React.FC<{ lang: Lang; initialPreset?: string | null }> = ({ lang, initialPreset }) => {
  const [lhs, setLhs] = useState('logb(a, a^3 * b^2)');
  const [rhs, setRhs] = useState('3 + 2*logb(a, b)');
  const [result, setResult] = useState<IdentityCheckResult>(() => verifyIdentity('logb(a, a^3 * b^2)', '3 + 2*logb(a, b)'));

  useEffect(() => {
    if (!initialPreset) return;
    const found = IDENTITY_PRESETS.find((p) => p.id === initialPreset);
    if (found) {
      setLhs(found.lhs);
      setRhs(found.rhs);
      setResult(verifyIdentity(found.lhs, found.rhs));
    }
  }, [initialPreset]);

  const run = (l = lhs, r = rhs) => setResult(verifyIdentity(l, r));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {IDENTITY_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setLhs(p.lhs);
              setRhs(p.rhs);
              run(p.lhs, p.rhs);
            }}
            className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:border-blue-400 cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="block mb-1">{lang === 'vi' ? 'Vế trái (LHS)' : 'Left-hand side (LHS)'}</span>
          <input
            type="text"
            value={lhs}
            onChange={(e) => setLhs(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono text-sm text-slate-900 dark:text-slate-100"
          />
        </label>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="block mb-1">{lang === 'vi' ? 'Vế phải (RHS)' : 'Right-hand side (RHS)'}</span>
          <input
            type="text"
            value={rhs}
            onChange={(e) => setRhs(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono text-sm text-slate-900 dark:text-slate-100"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => run()}
          className="px-4 py-2 min-h-[42px] text-sm font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
        >
          {lang === 'vi' ? 'Kiểm tra 6 bộ số ngẫu nhiên' : 'Test 6 random sets'}
        </button>
        <CopyLatexBtn tex={`${lhs} = ${rhs}`} lang={lang} />
      </div>

      {!result.valid && (
        <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 text-sm text-red-700 dark:text-red-300">
          {result.error}
        </div>
      )}

      {result.valid && (
        <div className="space-y-3">
          <div
            className={`rounded-lg border p-3.5 text-sm font-semibold ${
              result.allMatch
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                : 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300'
            }`}
          >
            {result.allMatch ? (
              <span>{lang === 'vi' ? 'Khớp ✓ trên cả 6 bộ giá trị thử (sai số tương đối < 10⁻⁹).' : 'Match ✓ across all 6 test sets (relative error < 10⁻⁹).'}</span>
            ) : (
              <span>
                {lang === 'vi' ? 'Chưa khớp ✗ tại ' : 'Mismatch ✗ at '}
                <span className="font-mono-num">
                  (x={result.firstMismatch!.vars.x}, y={result.firstMismatch!.vars.y}, a={result.firstMismatch!.vars.a}, b={result.firstMismatch!.vars.b}, α={result.firstMismatch!.vars.alpha}, β={result.firstMismatch!.vars.beta})
                </span>
              </span>
            )}
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full text-xs border-collapse font-mono-num">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                <tr>
                  <th className="px-2.5 py-2 text-left">Bộ số</th>
                  <th className="px-2.5 py-2 text-right">LHS</th>
                  <th className="px-2.5 py-2 text-right">RHS</th>
                  <th className="px-2.5 py-2 text-center">KQ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 bg-white dark:bg-slate-900">
                {result.samples.map((s, idx) => (
                  <tr key={idx}>
                    <td className="px-2.5 py-2 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      x={s.vars.x}, y={s.vars.y}, a={s.vars.a}, b={s.vars.b}, α={s.vars.alpha}, β={s.vars.beta}
                    </td>
                    <td className="px-2.5 py-2 text-right">{formatNum(s.lhs, lang, 5)}</td>
                    <td className="px-2.5 py-2 text-right">{formatNum(s.rhs, lang, 5)}</td>
                    <td className={`px-2.5 py-2 text-center font-bold ${s.match ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                      {s.match ? '✓' : '✗'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Lưu ý: kiểm tra số chỉ giúp phát hiện nhanh công thức sai hoặc củng cố trực giác, KHÔNG thay thế chứng minh đại số.'
              : 'Note: numeric testing quickly catches errors and builds intuition, but does NOT replace an algebraic proof.'}
          </p>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// TOOL (b): Interactive Function Grapher (pan, zoom, inspect)
// =========================================================================
const GRAPHER_COLORS = ['#1D4ED8', '#059669', '#DC2626'];
const GRAPHER_PRESETS = [
  { id: '632', label: '6.32 (2^x)', exprs: ['2^x', '', ''], view: { cx: 0, cy: 3, scale: 42 } },
  { id: '633', label: '6.33 (so sánh)', exprs: ['logb(0.5, x)', 'e^(-x)', 'ln(x)'], view: { cx: 2, cy: 0, scale: 44 } },
  { id: '634', label: '6.34 (3 cơ số)', exprs: ['logb(2, x)', 'logb(5, x)', 'logb(1/2, x)'], view: { cx: 4, cy: 0.5, scale: 42 } },
];

const GrapherTool: React.FC<{ lang: Lang; initialPreset?: string | null }> = ({ lang, initialPreset }) => {
  const [exprs, setExprs] = useState<string[]>(['logb(2, x)', 'logb(5, x)', 'logb(1/2, x)']);
  const [view, setView] = useState({ cx: 3.5, cy: 0.5, scale: 40 }); // px per unit
  const [inspectPt, setInspectPt] = useState<{ x: number; ys: Array<{ expr: string; y: number; color: string }> } | null>(null);
  const draggingRef = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!initialPreset) return;
    const found = GRAPHER_PRESETS.find((p) => p.id === initialPreset);
    if (found) {
      setExprs(found.exprs);
      setView(found.view);
    }
  }, [initialPreset]);

  const width = 520;
  const height = 340;
  const toScreenX = (x: number) => width / 2 + (x - view.cx) * view.scale;
  const toScreenY = (y: number) => height / 2 - (y - view.cy) * view.scale;
  const toMathX = (sx: number) => view.cx + (sx - width / 2) / view.scale;

  const xMin = view.cx - width / (2 * view.scale);
  const xMax = view.cx + width / (2 * view.scale);
  const yMin = view.cy - height / (2 * view.scale);
  const yMax = view.cy + height / (2 * view.scale);

  const curvePaths = useMemo(() => {
    const samples = 420;
    return exprs.map((expr) => {
      if (!expr.trim()) return '';
      const d: string[] = [];
      let pen = false;
      for (let i = 0; i <= samples; i += 1) {
        const x = xMin + ((xMax - xMin) * i) / samples;
        const y = evalExpr(expr, { x });
        if (!Number.isFinite(y) || y < yMin - 2 || y > yMax + 2) {
          pen = false;
          continue;
        }
        d.push(`${pen ? 'L' : 'M'} ${toScreenX(x).toFixed(1)} ${toScreenY(y).toFixed(1)}`);
        pen = true;
      }
      return d.join(' ');
    });
  }, [exprs, xMin, xMax, yMin, yMax, view]);

  const getSvgCoords = (clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { sx: 0, sy: 0 };
    return {
      sx: ((clientX - rect.left) / rect.width) * width,
      sy: ((clientY - rect.top) / rect.height) * height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy };
    const { sx } = getSvgCoords(e.clientX, e.clientY);
    const mx = toMathX(sx);
    setInspectPt({
      x: mx,
      ys: exprs
        .map((expr, i) => ({ expr, y: evalExpr(expr, { x: mx }), color: GRAPHER_COLORS[i] }))
        .filter((it) => it.expr.trim() && Number.isFinite(it.y)),
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dxPx = ((e.clientX - draggingRef.current.x) / rect.width) * width;
    const dyPx = ((e.clientY - draggingRef.current.y) / rect.height) * height;
    setView((prev) => ({
      ...prev,
      cx: draggingRef.current!.cx - dxPx / prev.scale,
      cy: draggingRef.current!.cy + dyPx / prev.scale,
    }));
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  const step = view.scale > 60 ? 0.5 : view.scale > 22 ? 1 : 2;
  const xGrid: number[] = [];
  for (let x = Math.ceil(xMin / step) * step; x <= xMax; x += step) xGrid.push(+x.toFixed(2));
  const yGrid: number[] = [];
  for (let y = Math.ceil(yMin / step) * step; y <= yMax; y += step) yGrid.push(+y.toFixed(2));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {GRAPHER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setExprs(p.exprs);
                setView(p.view);
              }}
              className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setView((v) => ({ ...v, scale: Math.min(140, v.scale * 1.25) }))}
            aria-label="Zoom in"
            className="p-2 min-h-[36px] min-w-[36px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setView((v) => ({ ...v, scale: Math.max(12, v.scale / 1.25) }))}
            aria-label="Zoom out"
            className="p-2 min-h-[36px] min-w-[36px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setView({ cx: 3.5, cy: 0.5, scale: 40 })}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Đặt lại' : 'Reset'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {exprs.map((expr, idx) => (
          <label key={idx} className="flex items-center gap-2 text-xs">
            <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: GRAPHER_COLORS[idx] }} />
            <input
              type="text"
              value={expr}
              placeholder={`f${idx + 1}(x)`}
              onChange={(e) => {
                const next = [...exprs];
                next[idx] = e.target.value;
                setExprs(next);
              }}
              className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100"
            />
          </label>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden touch-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block cursor-grab active:cursor-grabbing select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <g className="stroke-slate-200/80 dark:stroke-slate-800" strokeWidth="1">
            {xGrid.map((x) => (
              <line key={`gx-${x}`} x1={toScreenX(x)} y1={0} x2={toScreenX(x)} y2={height} />
            ))}
            {yGrid.map((y) => (
              <line key={`gy-${y}`} x1={0} y1={toScreenY(y)} x2={width} y2={toScreenY(y)} />
            ))}
          </g>
          <line x1={0} y1={toScreenY(0)} x2={width} y2={toScreenY(0)} className="stroke-slate-500" strokeWidth="1.5" />
          <line x1={toScreenX(0)} y1={0} x2={toScreenX(0)} y2={height} className="stroke-slate-500" strokeWidth="1.5" />
          {xGrid.filter((x) => x !== 0).map((x) => (
            <text key={`tx-${x}`} x={toScreenX(x)} y={Math.min(height - 4, Math.max(12, toScreenY(0) + 13))} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono-num">
              {x}
            </text>
          ))}
          {yGrid.filter((y) => y !== 0).map((y) => (
            <text key={`ty-${y}`} x={Math.max(4, Math.min(width - 20, toScreenX(0) + 6))} y={toScreenY(y) + 3} className="fill-slate-500 text-[10px] font-mono-num">
              {y}
            </text>
          ))}
          {curvePaths.map((d, idx) =>
            d ? (
              <path key={`p-${idx}`} d={d} fill="none" stroke={GRAPHER_COLORS[idx]} strokeWidth="2.4" strokeLinecap="round" />
            ) : null
          )}
          {inspectPt && (
            <g>
              <line x1={toScreenX(inspectPt.x)} y1={0} x2={toScreenX(inspectPt.x)} y2={height} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1" />
              {inspectPt.ys.map((pt, i) => (
                <circle key={i} cx={toScreenX(inspectPt.x)} cy={toScreenY(pt.y)} r="4" fill={pt.color} stroke="#fff" strokeWidth="1.5" />
              ))}
            </g>
          )}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
        {inspectPt ? (
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono-num">
            <span>x = {formatNum(inspectPt.x, lang, 2)}</span>
            {inspectPt.ys.map((pt, i) => (
              <span key={i} style={{ color: pt.color }}>
                {pt.expr} = {formatNum(pt.y, lang, 3)}
              </span>
            ))}
          </div>
        ) : (
          <span>{lang === 'vi' ? 'Kéo để dịch chuyển, chạm vào đồ thị để xem toạ độ (x; y).' : 'Drag to pan, tap the graph to inspect (x; y).'}</span>
        )}
        <CopyLatexBtn tex={exprs.filter(Boolean).join('; ')} lang={lang} />
      </div>
    </div>
  );
};

// =========================================================================
// TOOL (c): Domain Finder
// =========================================================================
const DOMAIN_PRESETS = [
  { id: '637a', label: '6.37a: √(4^x − 2^(x+1))', expr: '4^x - 2^(x+1)', kind: 'sqrt' as const, extraCond: '' },
  { id: '637b', label: '6.37b: ln(1 − ln x)', expr: '1 - ln(x)', kind: 'ln' as const, extraCond: 'x > 0' },
];

const DomainTool: React.FC<{ lang: Lang; initialPreset?: string | null }> = ({ lang, initialPreset }) => {
  const [expr, setExpr] = useState('4^x - 2^(x+1)');
  const [kind, setKind] = useState<'log' | 'ln' | 'sqrt' | 'exp'>('sqrt');

  useEffect(() => {
    if (!initialPreset) return;
    const found = DOMAIN_PRESETS.find((p) => p.id === initialPreset);
    if (found) {
      setExpr(found.expr);
      setKind(found.kind);
    }
  }, [initialPreset]);

  const analysis = useMemo(() => {
    const minX = -10;
    const maxX = 10;
    const N = 800;
    const dx = (maxX - minX) / N;
    const validFlags: boolean[] = [];

    for (let i = 0; i <= N; i += 1) {
      const x = minX + i * dx;
      const fx = evalExpr(expr, { x });
      if (!Number.isFinite(fx)) {
        validFlags.push(false);
      } else if (kind === 'sqrt') {
        validFlags.push(fx >= -1e-9);
      } else if (kind === 'log' || kind === 'ln') {
        validFlags.push(fx > 1e-9);
      } else {
        validFlags.push(true);
      }
    }

    const intervals: Array<{ start: number; end: number; openStart: boolean; openEnd: boolean }> = [];
    let i = 0;
    while (i <= N) {
      if (!validFlags[i]) {
        i += 1;
        continue;
      }
      const startIdx = i;
      while (i <= N && validFlags[i]) i += 1;
      const endIdx = i - 1;
      const s = +(minX + startIdx * dx).toFixed(2);
      const e = +(minX + endIdx * dx).toFixed(2);
      const openStart = startIdx === 0 ? true : kind !== 'sqrt';
      const openEnd = endIdx === N ? true : kind !== 'sqrt';
      // Check if endpoint is right next to e ≈ 2.72
      const fmtVal = (v: number, isMin: boolean, isMax: boolean) => {
        if (isMin && startIdx === 0) return '-\\infty';
        if (isMax && endIdx === N) return '+\\infty';
        if (Math.abs(v - Math.E) < 0.04) return 'e';
        if (Math.abs(v - Math.round(v)) < 0.04) return String(Math.round(v));
        return lang === 'vi' ? String(v).replace('.', '{,}') : String(v);
      };
      void fmtVal;
      intervals.push({ start: s, end: e, openStart: startIdx === 0 ? true : openStart, openEnd: endIdx === N ? true : openEnd });
    }

    const formatBoundary = (v: number, isLeftInf: boolean, isRightInf: boolean) => {
      if (isLeftInf) return '-\\infty';
      if (isRightInf) return '+\\infty';
      if (Math.abs(v - Math.E) < 0.04) return 'e';
      if (Math.abs(v - Math.round(v)) < 0.04) return String(Math.round(v));
      return lang === 'vi' ? String(v).replace('.', '{,}') : String(v);
    };

    const tex =
      intervals.length === 0
        ? 'D = \\varnothing'
        : `D = ${intervals
            .map((iv) => {
              const isLeftInf = iv.start <= minX + dx * 1.5;
              const isRightInf = iv.end >= maxX - dx * 1.5;
              const lBr = isLeftInf || iv.openStart ? '(' : '[';
              const rBr = isRightInf || iv.openEnd ? ')' : ']';
              return `${lBr}${formatBoundary(iv.start, isLeftInf, false)};\\ ${formatBoundary(iv.end, false, isRightInf)}${rBr}`;
            })
            .join(' \\cup ')}`;

    return { validFlags, intervals, tex, minX, maxX };
  }, [expr, kind, lang]);

  const toPct = (v: number) => ((v - analysis.minX) / (analysis.maxX - analysis.minX)) * 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {DOMAIN_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setExpr(p.expr);
              setKind(p.kind);
            }}
            className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="block mb-1">{lang === 'vi' ? 'Biểu thức f(x)' : 'Expression f(x)'}</span>
          <input
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono text-sm"
          />
        </label>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="block mb-1">{lang === 'vi' ? 'Dạng hàm số' : 'Function form'}</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as typeof kind)}
            className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="sqrt">y = √f(x)</option>
            <option value="log">y = log f(x)</option>
            <option value="ln">y = ln f(x)</option>
            <option value="exp">y = a^f(x)</option>
          </select>
        </label>
      </div>

      {/* Number line visualization */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="relative h-8 flex items-center">
          <div className="absolute inset-x-0 h-1 rounded bg-slate-200 dark:bg-slate-700" />
          {analysis.intervals.map((iv, idx) => (
            <div
              key={idx}
              className="absolute h-2.5 rounded-full bg-blue-600 dark:bg-blue-500"
              style={{
                left: `${Math.max(0, toPct(iv.start))}%`,
                width: `${Math.max(1, toPct(iv.end) - toPct(iv.start))}%`,
              }}
            />
          ))}
        </div>
        <div className="flex justify-between text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
          <span>-10</span>
          <span>-5</span>
          <span>0</span>
          <span>e ≈ 2.7</span>
          <span>5</span>
          <span>10</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-3">
        <div className="text-sm text-slate-900 dark:text-slate-100">
          <span className="text-xs font-semibold text-blue-800 dark:text-blue-300 mr-2">
            {lang === 'vi' ? 'Kết luận (quét trên [-10; 10]):' : 'Estimated domain (scanned on [-10; 10]):'}
          </span>
          <MathFormula tex={analysis.tex} />
        </div>
        <CopyLatexBtn tex={analysis.tex} lang={lang} />
      </div>
    </div>
  );
};

// =========================================================================
// TOOL (d): Inflation & Free Growth
// =========================================================================
const ModelsTool: React.FC<{ lang: Lang; initialPreset?: string | null }> = ({ lang, initialPreset }) => {
  const [subTab, setSubTab] = useState<'inflation' | 'growth'>('inflation');
  // Inflation state
  const [P, setP] = useState(100);
  const [rPct, setRPct] = useState(8);
  const [n, setN] = useState(2);
  const [targetA, setTargetA] = useState(90);

  // Growth state
  const [N0, setN0] = useState(500);
  const [N1, setN1] = useState(800);
  const [t, setT] = useState(5);

  useEffect(() => {
    if (!initialPreset) return;
    if (initialPreset.startsWith('638')) {
      setSubTab('inflation');
      if (initialPreset === '638a') {
        setP(100); setRPct(8); setN(2);
      } else if (initialPreset === '638b') {
        setP(100); setTargetA(90); setN(2);
      } else if (initialPreset === '638c') {
        setP(100); setRPct(5); setN(13.51);
      }
    } else if (initialPreset.startsWith('639')) {
      setSubTab('growth');
      setN0(500); setN1(800); setT(5);
    }
  }, [initialPreset]);

  const A = P * Math.pow(1 - rPct / 100, n);
  const halfYears = rPct > 0 && rPct < 100 ? Math.log(0.5) / Math.log(1 - rPct / 100) : NaN;
  const solvedR = P > 0 && targetA > 0 && n > 0 ? 100 * (1 - Math.pow(targetA / P, 1 / n)) : NaN;

  const growthR = N0 > 0 && N1 > 0 ? Math.log(N1 / N0) : NaN;
  const Nt = Number.isFinite(growthR) ? N0 * Math.exp(growthR * t) : NaN;
  const doubleTime = Number.isFinite(growthR) && growthR > 0 ? Math.log(2) / growthR : NaN;

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-lg p-1 bg-slate-200/80 dark:bg-slate-800 border border-slate-300/60 dark:border-slate-700">
        <button
          type="button"
          onClick={() => setSubTab('inflation')}
          className={`px-3.5 py-1.5 min-h-[38px] text-xs font-semibold rounded-md cursor-pointer ${
            subTab === 'inflation' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {lang === 'vi' ? 'Lạm phát (6.38)' : 'Inflation (6.38)'}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('growth')}
          className={`px-3.5 py-1.5 min-h-[38px] text-xs font-semibold rounded-md cursor-pointer ${
            subTab === 'growth' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {lang === 'vi' ? 'Tăng trưởng tự do (6.39)' : 'Free growth (6.39)'}
        </button>
      </div>

      {subTab === 'inflation' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { setP(100); setRPct(8); setN(2); }} className="px-3 py-1.5 min-h-[36px] text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer">
              6.38a (P=100, r=8%, n=2)
            </button>
            <button type="button" onClick={() => { setP(100); setTargetA(90); setN(2); }} className="px-3 py-1.5 min-h-[36px] text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer">
              6.38b (P=100, A=90, n=2)
            </button>
            <button type="button" onClick={() => { setP(100); setRPct(5); setN(2); }} className="px-3 py-1.5 min-h-[36px] text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer">
              6.38c (r=5% → nửa)
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="block mb-1">P ({lang === 'vi' ? 'triệu đồng' : 'M VND'})</span>
              <input type="number" value={P} onChange={(e) => setP(+e.target.value || 0)} className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-sm" />
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="block mb-1">r (%)</span>
              <input type="number" step="0.5" value={rPct} onChange={(e) => setRPct(+e.target.value || 0)} className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-sm" />
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="block mb-1">n ({lang === 'vi' ? 'năm' : 'years'})</span>
              <input type="number" step="0.5" value={n} onChange={(e) => setN(+e.target.value || 0)} className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-sm" />
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="block mb-1">{lang === 'vi' ? 'A biết trước (tìm r)' : 'Known A (find r)'}</span>
              <input type="number" value={targetA} onChange={(e) => setTargetA(+e.target.value || 0)} className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-sm" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-1">
              <div className="text-xs text-slate-500">{lang === 'vi' ? 'Sức mua còn lại A' : 'Remaining value A'}</div>
              <div className="text-lg font-bold font-mono-num text-blue-700 dark:text-blue-300">
                {formatNum(A, lang, 2)} {lang === 'vi' ? 'triệu' : 'M'}
              </div>
              <MathFormula tex={`A = P\\left(1 - \\dfrac{r}{100}\\right)^n`} className="text-xs text-slate-600 dark:text-slate-400" />
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-1">
              <div className="text-xs text-slate-500">{lang === 'vi' ? 'Thời gian còn một nửa' : 'Time to reach half'}</div>
              <div className="text-lg font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                {formatNum(halfYears, lang, 2)} {lang === 'vi' ? 'năm' : 'years'}
              </div>
              <MathFormula tex={`n = \\log_{1-\\frac{r}{100}} 0.5`} className="text-xs text-slate-600 dark:text-slate-400" />
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-1">
              <div className="text-xs text-slate-500">{lang === 'vi' ? 'Tỉ lệ r (từ P, A, n)' : 'Avg rate r (from P, A, n)'}</div>
              <div className="text-lg font-bold font-mono-num text-amber-700 dark:text-amber-400">
                {formatNum(solvedR, lang, 2)}%
              </div>
              <MathFormula tex={`r = 100\\left(1 - \\left(\\dfrac{A}{P}\\right)^{\\frac{1}{n}}\\right)`} className="text-xs text-slate-600 dark:text-slate-400" />
            </div>
          </div>
          <CopyLatexBtn tex={`A = ${P}\\left(1 - \\dfrac{${rPct}}{100}\\right)^{${n}} \\approx ${A.toFixed(2)}`} lang={lang} />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { setN0(500); setN1(800); setT(5); }} className="px-3 py-1.5 min-h-[36px] text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer">
              6.39a (500 → 800, t=5)
            </button>
            <button type="button" onClick={() => { setN0(500); setN1(800); setT(1.47); }} className="px-3 py-1.5 min-h-[36px] text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer">
              6.39b ({lang === 'vi' ? 'gấp đôi' : 'double'})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="block mb-1">N₀</span>
              <input type="number" value={N0} onChange={(e) => setN0(+e.target.value || 0)} className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-sm" />
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="block mb-1">N(1)</span>
              <input type="number" value={N1} onChange={(e) => setN1(+e.target.value || 0)} className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-sm" />
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="block mb-1">t ({lang === 'vi' ? 'giờ' : 'hours'})</span>
              <input type="number" step="0.5" value={t} onChange={(e) => setT(+e.target.value || 0)} className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-sm" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-1">
              <div className="text-xs text-slate-500">r = ln(N(1)/N₀)</div>
              <div className="text-lg font-bold font-mono-num text-blue-700 dark:text-blue-300">
                {formatNum(growthR, lang, 4)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-1">
              <div className="text-xs text-slate-500">N(t)</div>
              <div className="text-lg font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                {formatNum(Nt, lang, 0)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-1">
              <div className="text-xs text-slate-500">{lang === 'vi' ? 'Thời gian gấp đôi' : 'Doubling time'}</div>
              <div className="text-lg font-bold font-mono-num text-amber-700 dark:text-amber-400">
                {formatNum(doubleTime, lang, 2)} {lang === 'vi' ? 'giờ' : 'h'}
              </div>
            </div>
          </div>
          <CopyLatexBtn tex={`N(${t}) = ${N0} e^{${growthR.toFixed(4)} \\cdot ${t}} \\approx ${Math.round(Nt)}`} lang={lang} />
        </div>
      )}
    </div>
  );
};

// =========================================================================
// TOOL (e): Benford's Law
// =========================================================================
const BenfordTool: React.FC<{ lang: Lang; initialPreset?: string | null }> = ({ lang, initialPreset }) => {
  const [pPercent, setPPercent] = useState(9.7);

  useEffect(() => {
    if (initialPreset === '640b') setPPercent(9.7);
    if (initialPreset === '640c') setPPercent(30.1);
  }, [initialPreset]);

  const bars = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const d = i + 1;
        const p = Math.log10((d + 1) / d);
        return { d, p, pct: p * 100 };
      }),
    []
  );

  const P = pPercent / 100;
  const rawD = P > 0 ? 1 / (Math.pow(10, P) - 1) : NaN;
  const roundedD = Number.isFinite(rawD) ? Math.min(9, Math.max(1, Math.round(rawD))) : null;
  const checkPct = roundedD ? Math.log10((roundedD + 1) / roundedD) * 100 : NaN;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setPPercent(9.7)} className="px-3 py-1.5 min-h-[36px] text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer">
          6.40b: P = 9,7% → d = 4
        </button>
        <button type="button" onClick={() => setPPercent(30.1)} className="px-3 py-1.5 min-h-[36px] text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 cursor-pointer">
          6.40c: d = 1 → 30,1%
        </button>
      </div>

      {/* Bar chart */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-end justify-between gap-1.5 h-44 pt-4">
          {bars.map((bar) => {
            const active = roundedD === bar.d;
            const heightPct = (bar.pct / 32) * 100;
            return (
              <button
                key={bar.d}
                type="button"
                onClick={() => setPPercent(+bar.pct.toFixed(1))}
                className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                title={`d = ${bar.d}: ${bar.pct.toFixed(1)}%`}
              >
                <span className="text-[10px] font-mono-num text-slate-600 dark:text-slate-300 mb-1">
                  {formatNum(bar.pct, lang, 1)}%
                </span>
                <div
                  className={`w-full rounded-t-md transition-colors ${
                    active ? 'bg-blue-700 dark:bg-blue-500' : 'bg-blue-200 dark:bg-blue-900/70 group-hover:bg-blue-400'
                  }`}
                  style={{ height: `${Math.max(4, heightPct)}%` }}
                />
                <span className={`mt-1.5 text-xs font-mono-num font-semibold ${active ? 'text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-300'}`}>
                  {bar.d}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 text-center">
          <RichText text={lang === 'vi' ? 'Tổng xác suất $\\sum_{d=1}^{9} \\log \\dfrac{d+1}{d} = \\log 10 = 1$ (100%). Nhấn vào cột để thử.' : 'Total probability $\\sum_{d=1}^{9} \\log \\dfrac{d+1}{d} = \\log 10 = 1$ (100%). Click a bar to inspect.'} inline />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
        <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="block mb-1">{lang === 'vi' ? 'Nhập xác suất P (%)' : 'Enter probability P (%)'}</span>
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="50"
            value={pPercent}
            onChange={(e) => setPPercent(parseFloat(e.target.value) || 0)}
            className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num text-sm"
          />
        </label>
        <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-3 text-sm">
          <div className="font-mono-num">
            d = 1 / (10^P − 1) ≈ <strong>{formatNum(rawD, lang, 2)}</strong> →{' '}
            <strong className="text-blue-700 dark:text-blue-300">d = {roundedD ?? '—'}</strong>
          </div>
          {roundedD && (
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {lang === 'vi' ? `Kiểm tra: P(${roundedD}) = log(${roundedD + 1}/${roundedD}) ≈ ${formatNum(checkPct, lang, 2)}%` : `Check: P(${roundedD}) = log(${roundedD + 1}/${roundedD}) ≈ ${formatNum(checkPct, lang, 2)}%`}
            </div>
          )}
        </div>
      </div>
      <CopyLatexBtn tex={`d = \\dfrac{1}{10^P - 1}`} lang={lang} />
    </div>
  );
};

// =========================================================================
// MAIN TAB 2 COMPONENT
// =========================================================================
export const TabLab: React.FC<TabLabProps> = ({ lang, openTool, preset, onClearPreset }) => {
  const [expanded, setExpanded] = useState<Record<LabToolId, boolean>>({
    identity: true,
    grapher: false,
    domain: false,
    models: false,
    benford: false,
  });

  useEffect(() => {
    if (!openTool) return;
    setExpanded((prev) => ({ ...prev, [openTool]: true }));
    const el = document.getElementById(`lab-${openTool}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (onClearPreset) {
      const timer = setTimeout(onClearPreset, 500);
      return () => clearTimeout(timer);
    }
  }, [openTool, preset, onClearPreset]);

  const tools: Array<{ id: LabToolId; title: { vi: string; en: string }; desc: { vi: string; en: string } }> = [
    {
      id: 'identity',
      title: { vi: '1. Kiểm tra đồng nhất thức bằng số', en: '1. Numeric identity checker' },
      desc: { vi: 'Thử 6 bộ số ngẫu nhiên dương (a, b ≠ 1) để phát hiện nhanh công thức sai.', en: 'Test 6 random positive sets (a, b ≠ 1) to quickly spot false statements.' },
    },
    {
      id: 'grapher',
      title: { vi: '2. Máy vẽ đồ thị tương tác', en: '2. Interactive function grapher' },
      desc: { vi: 'Vẽ tối đa 3 hàm số, kéo dịch chuyển, phóng to/thu nhỏ và xem toạ độ (x; y).', en: 'Plot up to 3 functions, pan, zoom, and inspect coordinates (x; y).' },
    },
    {
      id: 'domain',
      title: { vi: '3. Công cụ tìm tập xác định', en: '3. Domain finder' },
      desc: { vi: 'Quét biểu thức f(x) trên [-10; 10] cho dạng căn, log, ln, hàm mũ.', en: 'Scan f(x) across [-10; 10] for sqrt, log, ln, and exponential forms.' },
    },
    {
      id: 'models',
      title: { vi: '4. Lạm phát và tăng trưởng tự do', en: '4. Inflation & free growth models' },
      desc: { vi: 'Mô phỏng Bài 6.38 (lạm phát) và Bài 6.39 (nuôi cấy vi khuẩn).', en: 'Simulate Exercise 6.38 (inflation) and Exercise 6.39 (bacterial growth).' },
    },
    {
      id: 'benford',
      title: { vi: '5. Công thức Benford (Bài 6.40)', en: '5. Benford\'s formula (Exercise 6.40)' },
      desc: { vi: 'Biểu đồ cột xác suất chữ số đầu tiên d = 1…9 và tìm d từ P (%).', en: 'Bar chart of first-digit probabilities d = 1…9 and inverse solver from P (%).' },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          {lang === 'vi' ? 'Phòng thí nghiệm ôn tập chương VI' : 'Chapter VI Function Lab'}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {lang === 'vi'
            ? 'Năm công cụ tương tác hỗ trợ kiểm chứng công thức, vẽ đồ thị và giải các mô hình thực tế. Chạy hoàn toàn trên máy, không cần AI.'
            : 'Five interactive tools for checking identities, graphing curves, and exploring real-life models locally without AI.'}
        </p>
      </div>

      {tools.map((tool) => {
        const isOpen = expanded[tool.id];
        return (
          <section
            key={tool.id}
            id={`lab-${tool.id}`}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden scroll-mt-24"
          >
            <button
              type="button"
              onClick={() => setExpanded((prev) => ({ ...prev, [tool.id]: !prev[tool.id] }))}
              className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 min-h-[54px] text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {tool.title[lang]}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {tool.desc[lang]}
                </p>
              </div>
              {isOpen ? (
                <ChevronUp className="w-5 h-5 shrink-0 text-slate-500" />
              ) : (
                <ChevronDown className="w-5 h-5 shrink-0 text-slate-500" />
              )}
            </button>
            {isOpen && (
              <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800">
                {tool.id === 'identity' && <IdentityTool lang={lang} initialPreset={openTool === 'identity' ? preset : null} />}
                {tool.id === 'grapher' && <GrapherTool lang={lang} initialPreset={openTool === 'grapher' ? preset : null} />}
                {tool.id === 'domain' && <DomainTool lang={lang} initialPreset={openTool === 'domain' ? preset : null} />}
                {tool.id === 'models' && <ModelsTool lang={lang} initialPreset={openTool === 'models' ? preset : null} />}
                {tool.id === 'benford' && <BenfordTool lang={lang} initialPreset={openTool === 'benford' ? preset : null} />}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
