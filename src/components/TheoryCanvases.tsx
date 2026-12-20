import React, { useMemo, useState } from 'react';
import { Check, X, RotateCcw } from 'lucide-react';
import { Lang } from '../types';
import { formatNum } from '../utils/mathEval';
import { MathFormula, RichText } from './RichText';

const r = String.raw;

function eqClose(a: number, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) / Math.max(1, Math.abs(a), Math.abs(b)) < 1e-9;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

// =========================================================================
// 1. POWER-CHECK CANVAS
// =========================================================================
export const PowerCheckCanvas: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [x, setX] = useState(2);
  const [y, setY] = useState(3);
  const [alpha, setAlpha] = useState(1.5);
  const [beta, setBeta] = useState(0.5);
  const [k, setK] = useState(3);
  const [divide58, setDivide58] = useState(false);

  const safeX = x > 0 ? x : 2;
  const safeY = y > 0 ? y : 3;

  const rows = useMemo(
    () => [
      {
        tex: String.raw`x^{\alpha}\cdot x^{\beta} = x^{\alpha+\beta}`,
        lhs: Math.pow(safeX, alpha) * Math.pow(safeX, beta),
        rhs: Math.pow(safeX, alpha + beta),
      },
      {
        tex: String.raw`(x^{\alpha})^{\beta} = x^{\alpha\beta}`,
        lhs: Math.pow(Math.pow(safeX, alpha), beta),
        rhs: Math.pow(safeX, alpha * beta),
      },
      {
        tex: String.raw`(xy)^{\alpha} = x^{\alpha}\cdot y^{\alpha}`,
        lhs: Math.pow(safeX * safeY, alpha),
        rhs: Math.pow(safeX, alpha) * Math.pow(safeY, alpha),
      },
      {
        tex: String.raw`\dfrac{x^{\alpha}}{x^{\beta}} = x^{\alpha-\beta}`,
        lhs: Math.pow(safeX, alpha) / Math.pow(safeX, beta),
        rhs: Math.pow(safeX, alpha - beta),
      },
    ],
    [safeX, safeY, alpha, beta]
  );

  const trapLhs = Math.pow(safeX, alpha) * Math.pow(safeY, beta);
  const trapRhs = Math.pow(safeX * safeY, alpha + beta);
  const trapEqual = eqClose(trapLhs, trapRhs);

  const numK = Math.pow(2, k) - 1;
  const denK = Math.pow(2, k);
  const nestedTex = useMemo(() => {
    let inner = 'x';
    for (let i = 1; i < k; i += 1) {
      inner = `x\\sqrt{${inner}}`;
    }
    return `\\sqrt{${inner}}`;
  }, [k]);

  // Subtract 5/8 = numK/denK - 5/8
  const diffNumRaw = numK * 8 - 5 * denK;
  const diffDenRaw = denK * 8;
  const g = gcd(diffNumRaw, diffDenRaw);
  const diffNum = diffNumRaw / g;
  const diffDen = diffDenRaw / g;

  const reset = () => {
    setX(2);
    setY(3);
    setAlpha(1.5);
    setBeta(0.5);
    setK(3);
    setDivide58(false);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600 dark:text-slate-300 max-w-prose">
          {lang === 'vi'
            ? 'Thay đổi x, y (dương) và α, β để kiểm chứng ngay từng quy tắc luỹ thừa và tránh bẫy Bài 6.27.'
            : 'Adjust positive x, y and real α, β to verify each power rule live and spot the trap in Exercise 6.27.'}
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'x (> 0)', val: x, set: setX, min: 0.1, step: 0.5 },
          { label: 'y (> 0)', val: y, set: setY, min: 0.1, step: 0.5 },
          { label: 'α', val: alpha, set: setAlpha, min: -5, step: 0.5 },
          { label: 'β', val: beta, set: setBeta, min: -5, step: 0.5 },
        ].map((inp) => (
          <label key={inp.label} className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="block mb-1">{inp.label}</span>
            <input
              type="number"
              step={inp.step}
              min={inp.min}
              value={inp.val}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (Number.isFinite(v)) inp.set(v);
              }}
              className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
        ))}
      </div>

      {/* Valid identity rows */}
      <div className="divide-y divide-slate-200 dark:divide-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        {rows.map((row, idx) => {
          const ok = eqClose(row.lhs, row.rhs);
          return (
            <div key={idx} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
              <div className="math-prose text-slate-800 dark:text-slate-100">
                <MathFormula tex={row.tex} />
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-num">
                <span className="text-slate-600 dark:text-slate-300">
                  {formatNum(row.lhs, lang, 4)} = {formatNum(row.rhs, lang, 4)}
                </span>
                {ok ? (
                  <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <Check className="w-4 h-4" /> ✓
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 text-red-700 dark:text-red-400 font-semibold">
                    <X className="w-4 h-4" /> ✗
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Trap block (Ex 6.27) */}
      <div className="rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/30 p-3">
        <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1.5">
          {lang === 'vi' ? 'Bẫy thường gặp (Bài 6.27)' : 'Common trap (Exercise 6.27)'}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="math-prose">
            <MathFormula tex={String.raw`x^{\alpha}\cdot y^{\beta}`} />{' '}
            <span className="text-slate-500">{lang === 'vi' ? 'so với' : 'vs'}</span>{' '}
            <MathFormula tex={String.raw`(xy)^{\alpha+\beta}`} />
          </div>
          <div className="flex items-center gap-2 text-xs font-mono-num">
            <span>
              {formatNum(trapLhs, lang, 4)} {trapEqual ? '=' : '≠'} {formatNum(trapRhs, lang, 4)}
            </span>
            {trapEqual ? (
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">✓</span>
            ) : (
              <span className="text-red-700 dark:text-red-400 font-semibold">✗</span>
            )}
          </div>
        </div>
        <p className="mt-1.5 text-xs text-amber-900/90 dark:text-amber-200/90">
          {lang === 'vi'
            ? 'Lưu ý: chỉ gộp được thành (xy)^α khi hai số mũ bằng nhau.'
            : 'Note: you can combine into (xy)^α only when the two exponents are equal.'}
        </p>
      </div>

      {/* Nested roots (Ex 6.28) */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            {lang === 'vi' ? `Căn lồng nhau (Bài 6.28) — Số tầng căn: k = ${k}` : `Nested roots (Exercise 6.28) — Layers: k = ${k}`}
          </span>
          <button
            type="button"
            onClick={() => setDivide58((d) => !d)}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              divide58
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/40'
            }`}
          >
            {lang === 'vi' ? 'Chia cho x^(5/8)' : 'Divide by x^(5/8)'}
          </button>
        </div>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={k}
          aria-label={lang === 'vi' ? 'Số tầng căn k' : 'Root layers k'}
          onChange={(e) => setK(Number(e.target.value))}
          className="w-full accent-blue-700"
        />
        <div className="flex flex-wrap items-center gap-2 text-sm math-prose text-slate-800 dark:text-slate-100">
          <MathFormula tex={`${nestedTex} = x^{\\frac{2^${k}-1}{2^${k}}} = x^{\\frac{${numK}}{${denK}}}`} />
          {divide58 && (
            <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-300 font-medium">
              <MathFormula
                tex={`\\quad\\Longrightarrow\\quad : x^{\\frac{5}{8}} = x^{\\frac{${diffNum}}{${diffDen}}}${
                  diffNum === 1 && diffDen > 1 ? ` = \\sqrt[${diffDen}]{x}` : diffNum === 0 ? ' = 1' : ''
                }`}
              />
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. LOG-CHECK CANVAS
// =========================================================================
export const LogCheckCanvas: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [a, setA] = useState(2);
  const [b, setB] = useState(5);
  const [M, setM] = useState(8);
  const [N, setN] = useState(4);
  const [alpha, setAlpha] = useState(3);
  const [pVal, setPVal] = useState(Math.log(5) / Math.log(2));
  const [qVal, setQVal] = useState(Math.log(5) / Math.log(3));

  const validA = a > 0 && Math.abs(a - 1) > 1e-6 ? a : 2;
  const validB = b > 0 && Math.abs(b - 1) > 1e-6 ? b : 5;
  const validM = M > 0 ? M : 8;
  const validN = N > 0 ? N : 4;

  const logBase = (base: number, v: number) => Math.log(v) / Math.log(base);

  const rows = useMemo(
    () => [
      {
        tex: String.raw`\log_a(MN) = \log_a M + \log_a N`,
        lhs: logBase(validA, validM * validN),
        rhs: logBase(validA, validM) + logBase(validA, validN),
      },
      {
        tex: String.raw`\log_a\dfrac{M}{N} = \log_a M - \log_a N`,
        lhs: logBase(validA, validM / validN),
        rhs: logBase(validA, validM) - logBase(validA, validN),
      },
      {
        tex: String.raw`\log_a M^{\alpha} = \alpha\log_a M`,
        lhs: logBase(validA, Math.pow(validM, alpha)),
        rhs: alpha * logBase(validA, validM),
      },
      {
        tex: String.raw`\log_a M = \dfrac{\log_b M}{\log_b a}`,
        lhs: logBase(validA, validM),
        rhs: logBase(validB, validM) / logBase(validB, validA),
      },
      {
        tex: String.raw`\log_a b \cdot \log_b x = \log_a x`,
        lhs: logBase(validA, validB) * logBase(validB, validM),
        rhs: logBase(validA, validM),
      },
    ],
    [validA, validB, validM, validN, alpha]
  );

  const trapActual = logBase(validA, 1 / validM);
  const trapWrong = 1 / logBase(validA, validM);
  const trapRight = -logBase(validA, validM);

  const log65Direct = logBase(6, 5);
  const pqFormula = pVal + qVal !== 0 ? (pVal * qVal) / (pVal + qVal) : NaN;
  const ex631Match = eqClose(log65Direct, pqFormula);

  const reset = () => {
    setA(2);
    setB(5);
    setM(8);
    setN(4);
    setAlpha(3);
    setPVal(Math.log(5) / Math.log(2));
    setQVal(Math.log(5) / Math.log(3));
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600 dark:text-slate-300 max-w-prose">
          {lang === 'vi'
            ? 'Nhập cơ số a, b (> 0, ≠ 1) và M, N (> 0) để đối chiếu 5 quy tắc lôgarit, bẫy Bài 6.30 và minh hoạ số cho Bài 6.31.'
            : 'Enter bases a, b (> 0, ≠ 1) and M, N (> 0) to verify all 5 logarithm rules, the trap in 6.30, and a numeric check for 6.31.'}
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'a (>0, ≠1)', val: a, set: setA, min: 0.1, step: 0.5 },
          { label: 'b (>0, ≠1)', val: b, set: setB, min: 0.1, step: 0.5 },
          { label: 'M = x (>0)', val: M, set: setM, min: 0.1, step: 1 },
          { label: 'N (>0)', val: N, set: setN, min: 0.1, step: 1 },
          { label: 'α', val: alpha, set: setAlpha, min: -5, step: 0.5 },
        ].map((inp) => (
          <label key={inp.label} className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="block mb-1">{inp.label}</span>
            <input
              type="number"
              step={inp.step}
              min={inp.min}
              value={inp.val}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (Number.isFinite(v)) inp.set(v);
              }}
              className="w-full min-h-[42px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono-num text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
        ))}
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        {rows.map((row, idx) => {
          const ok = eqClose(row.lhs, row.rhs);
          return (
            <div key={idx} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
              <div className="math-prose text-slate-800 dark:text-slate-100">
                <MathFormula tex={row.tex} />
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-num">
                <span>
                  {formatNum(row.lhs, lang, 4)} = {formatNum(row.rhs, lang, 4)}
                </span>
                {ok ? (
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">✓</span>
                ) : (
                  <span className="text-red-700 dark:text-red-400 font-semibold">✗</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Trap 6.30 */}
      <div className="rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/30 p-3 space-y-1.5 text-xs">
        <div className="font-semibold text-amber-800 dark:text-amber-300">
          {lang === 'vi' ? 'Bẫy (Bài 6.30)' : 'Trap (Exercise 6.30)'}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            <MathFormula tex={String.raw`\log_a \dfrac{1}{x}`} /> vs <MathFormula tex={String.raw`\dfrac{1}{\log_a x}`} />
          </span>
          <span className="font-mono-num">
            {formatNum(trapActual, lang, 4)} ≠ {formatNum(trapWrong, lang, 4)}{' '}
            <strong className="text-red-700 dark:text-red-400">✗</strong>
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            <MathFormula tex={String.raw`\log_a \dfrac{1}{x}`} /> vs <MathFormula tex={String.raw`-\log_a x`} />
          </span>
          <span className="font-mono-num">
            {formatNum(trapActual, lang, 4)} = {formatNum(trapRight, lang, 4)}{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">✓</strong>
          </span>
        </div>
      </div>

      {/* Ex 6.31 */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-2.5">
        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          {lang === 'vi' ? 'Minh hoạ số cho Bài 6.31 (lời giải đại số xem ở Tab SGK)' : 'Numeric check for Exercise 6.31 (algebraic proof in Textbook tab)'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-xs text-slate-600 dark:text-slate-300">
            <span className="block mb-1">
              <MathFormula tex={String.raw`p = \log_2 5`} />
            </span>
            <input
              type="number"
              step="0.0001"
              value={+pVal.toFixed(4)}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (Number.isFinite(v)) setPVal(v);
              }}
              className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 font-mono-num text-sm"
            />
          </label>
          <label className="block text-xs text-slate-600 dark:text-slate-300">
            <span className="block mb-1">
              <MathFormula tex={String.raw`q = \log_3 5`} />
            </span>
            <input
              type="number"
              step="0.0001"
              value={+qVal.toFixed(4)}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (Number.isFinite(v)) setQVal(v);
              }}
              className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 font-mono-num text-sm"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num pt-1">
          <span>
            <MathFormula tex={String.raw`\log_6 5`} /> ≈ <strong>{formatNum(log65Direct, lang, 4)}</strong>
          </span>
          <span>
            <MathFormula tex={String.raw`\dfrac{pq}{p+q}`} /> ≈ <strong>{formatNum(pqFormula, lang, 4)}</strong>{' '}
            {ex631Match ? (
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">✓</span>
            ) : (
              <span className="text-amber-700 dark:text-amber-400 font-semibold">
                {lang === 'vi' ? '(gần đúng theo số đã nhập)' : '(approx. from entered values)'}
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 3. GRAPH-BASES CANVAS
// =========================================================================
const MONO_QUIZ = [
  {
    id: 'q1',
    tex: String.raw`y = \log_{0{,}5} x`,
    texEn: String.raw`y = \log_{0.5} x`,
    inc: false,
    whyVi: 'Cơ số 0,5 ∈ (0; 1) nên hàm số nghịch biến.',
    whyEn: 'Base 0.5 ∈ (0; 1), so the function is decreasing.',
  },
  {
    id: 'q2',
    tex: String.raw`y = e^{-x}`,
    texEn: String.raw`y = e^{-x}`,
    inc: false,
    whyVi: 'e^{-x} = (1/e)^x có cơ số 1/e < 1 nên nghịch biến.',
    whyEn: 'e^{-x} = (1/e)^x has base 1/e < 1, so it is decreasing.',
  },
  {
    id: 'q3',
    tex: String.raw`y = \left(\dfrac{1}{3}\right)^x`,
    texEn: String.raw`y = \left(\dfrac{1}{3}\right)^x`,
    inc: false,
    whyVi: 'Cơ số 1/3 ∈ (0; 1) nên hàm số nghịch biến.',
    whyEn: 'Base 1/3 ∈ (0; 1), so the function is decreasing.',
  },
  {
    id: 'q4',
    tex: String.raw`y = \ln x`,
    texEn: String.raw`y = \ln x`,
    inc: true,
    whyVi: 'Cơ số e ≈ 2,718 > 1 nên hàm số đồng biến trên (0; +∞).',
    whyEn: 'Base e ≈ 2.718 > 1, so the function is increasing on (0; +∞).',
  },
];

export const GraphBasesCanvas: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [a, setA] = useState(2);
  const [b, setB] = useState(5);
  const [c, setC] = useState(0.5);
  const [mode, setMode] = useState<'log' | 'exp'>('log');
  const [answers, setAnswers] = useState<Record<string, boolean | null>>({});

  const reset = () => {
    setA(2);
    setB(5);
    setC(0.5);
    setMode('log');
    setAnswers({});
  };

  const width = 440;
  const height = 290;
  const pad = { top: 18, right: 18, bottom: 28, left: 32 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xMin = mode === 'log' ? -0.5 : -3.5;
  const xMax = mode === 'log' ? 9 : 3.5;
  const yMin = mode === 'log' ? -3 : -0.5;
  const yMax = mode === 'log' ? 3.5 : 9;

  const toX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * plotH;

  const buildPath = (base: number) => {
    const pts: string[] = [];
    const steps = 260;
    const start = mode === 'log' ? 0.01 : xMin;
    let pen = false;
    for (let i = 0; i <= steps; i += 1) {
      const x = start + ((xMax - start) * i) / steps;
      const y = mode === 'log' ? Math.log(x) / Math.log(base) : Math.pow(base, x);
      if (!Number.isFinite(y) || y < yMin - 0.1 || y > yMax + 0.1) {
        pen = false;
        continue;
      }
      pts.push(`${pen ? 'L' : 'M'} ${toX(x).toFixed(2)} ${toY(y).toFixed(2)}`);
      pen = true;
    }
    return pts.join(' ');
  };

  const sorted = useMemo(() => {
    return [
      { name: 'a', val: a, color: '#1D4ED8' },
      { name: 'b', val: b, color: '#059669' },
      { name: 'c', val: c, color: '#DC2626' },
    ].sort((u, v) => v.val - u.val);
  }, [a, b, c]);

  const orderStr = sorted
    .map((item, idx) => {
      if (idx === 0) return item.name;
      const prev = sorted[idx - 1];
      const sep = Math.abs(prev.val - item.val) < 1e-6 ? ' = ' : ' > ';
      return sep + item.name;
    })
    .join('');

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg p-1 bg-slate-200/80 dark:bg-slate-800 border border-slate-300/70 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setMode('log')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'log'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            y = log(x)
          </button>
          <button
            type="button"
            onClick={() => setMode('exp')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'exp'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            y = base^x
          </button>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: `a = ${formatNum(a, lang, 1)}`, val: a, set: setA, min: 1.1, max: 10, color: 'text-blue-700 dark:text-blue-300' },
          { label: `b = ${formatNum(b, lang, 1)}`, val: b, set: setB, min: 1.1, max: 10, color: 'text-emerald-700 dark:text-emerald-300' },
          { label: `c = ${formatNum(c, lang, 1)}`, val: c, set: setC, min: 0.1, max: 0.9, color: 'text-red-700 dark:text-red-300' },
        ].map((sl) => (
          <label key={sl.color} className="block text-xs">
            <span className={`font-mono-num font-semibold ${sl.color}`}>{sl.label}</span>
            <input
              type="range"
              min={sl.min}
              max={sl.max}
              step={0.1}
              value={sl.val}
              aria-label={sl.label}
              onChange={(e) => sl.set(parseFloat(e.target.value))}
              className="mt-1 w-full accent-blue-700"
            />
          </label>
        ))}
      </div>

      {/* SVG Graph */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 sm:p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
          {/* Grid */}
          <g className="stroke-slate-200/80 dark:stroke-slate-800" strokeWidth="1">
            {Array.from({ length: Math.floor(xMax) - Math.ceil(xMin) + 1 }, (_, i) => Math.ceil(xMin) + i).map((x) => (
              <line key={`gx-${x}`} x1={toX(x)} y1={pad.top} x2={toX(x)} y2={pad.top + plotH} />
            ))}
            {Array.from({ length: Math.floor(yMax) - Math.ceil(yMin) + 1 }, (_, i) => Math.ceil(yMin) + i).map((y) => (
              <line key={`gy-${y}`} x1={pad.left} y1={toY(y)} x2={pad.left + plotW} y2={toY(y)} />
            ))}
          </g>
          {/* Axes */}
          <line x1={pad.left} y1={toY(0)} x2={pad.left + plotW} y2={toY(0)} className="stroke-slate-500" strokeWidth="1.5" />
          <line x1={toX(0)} y1={pad.top} x2={toX(0)} y2={pad.top + plotH} className="stroke-slate-500" strokeWidth="1.5" />

          {/* Curves */}
          <path d={buildPath(a)} fill="none" stroke="#1D4ED8" strokeWidth="2.4" strokeLinecap="round" />
          <path d={buildPath(b)} fill="none" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
          <path d={buildPath(c)} fill="none" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />

          {/* Anchor point */}
          <circle
            cx={toX(mode === 'log' ? 1 : 0)}
            cy={toY(mode === 'log' ? 0 : 1)}
            r="4.5"
            className="fill-slate-900 dark:fill-white stroke-white dark:stroke-slate-900"
            strokeWidth="1.5"
          />
          <text
            x={toX(mode === 'log' ? 1 : 0) + 7}
            y={toY(mode === 'log' ? 0 : 1) + (mode === 'log' ? 14 : -6)}
            className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono-num font-semibold"
          >
            {mode === 'log' ? '(1; 0)' : '(0; 1)'}
          </text>
        </svg>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono-num">
          <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-300">
            <span className="h-0.5 w-4 bg-blue-700 dark:bg-blue-400 inline-block" />
            {mode === 'log' ? `log_${formatNum(a, lang, 1)}(x)` : `${formatNum(a, lang, 1)}^x`}
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
            <span className="h-0.5 w-4 bg-emerald-600 dark:bg-emerald-400 inline-block" />
            {mode === 'log' ? `log_${formatNum(b, lang, 1)}(x)` : `${formatNum(b, lang, 1)}^x`}
          </span>
          <span className="inline-flex items-center gap-1.5 text-red-700 dark:text-red-300">
            <span className="h-0.5 w-4 bg-red-600 dark:bg-red-400 inline-block" />
            {mode === 'log' ? `log_${formatNum(c, lang, 1)}(x)` : `${formatNum(c, lang, 1)}^x`}
          </span>
        </div>
      </div>

      {/* Live conclusion */}
      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
        <strong>{lang === 'vi' ? 'Kết luận: ' : 'Conclusion: '}</strong>
        <span className="font-mono-num font-bold text-blue-700 dark:text-blue-300">{orderStr}</span>
        <span>
          {' — '}
          {mode === 'log'
            ? lang === 'vi'
              ? 'Đồ thị đi xuống ↔ cơ số < 1. Hai đồ thị đi lên: đồ thị thoải hơn có cơ số lớn hơn.'
              : 'Going down ↔ base < 1. Among rising graphs, the flatter one has the larger base.'
            : lang === 'vi'
            ? 'Đồ thị đi xuống ↔ cơ số < 1. Hai đồ thị đi lên: cơ số lớn hơn thì đồ thị mũ dốc hơn.'
            : 'Going down ↔ base < 1. Among rising graphs, a larger base gives a steeper exponential curve.'}
        </span>
      </div>

      {/* Mini quiz from Ex 6.33 */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-2.5">
        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          {lang === 'vi' ? 'Thử nhanh (Bài 6.33): Hàm số nào đồng biến?' : 'Quick check (Exercise 6.33): Which function is increasing?'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {MONO_QUIZ.map((q) => {
            const pick = answers[q.id];
            const isCorrect = pick === q.inc;
            return (
              <div
                key={q.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-2.5 space-y-2"
              >
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  <MathFormula tex={lang === 'vi' ? q.tex : q.texEn} />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: true }))}
                    className={`flex-1 min-h-[38px] text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      pick === true
                        ? q.inc
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-red-600 text-white border-red-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {lang === 'vi' ? 'Đồng biến' : 'Increasing'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: false }))}
                    className={`flex-1 min-h-[38px] text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      pick === false
                        ? !q.inc
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-red-600 text-white border-red-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {lang === 'vi' ? 'Nghịch biến' : 'Decreasing'}
                  </button>
                </div>
                {pick !== undefined && pick !== null && (
                  <p
                    className={`text-xs ${
                      isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {isCorrect ? '✓ ' : '✗ '}
                    {lang === 'vi' ? q.whyVi : q.whyEn}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 4. EQ-INEQ-RECAP CANVAS
// =========================================================================
const RECAP_PROBLEMS = [
  {
    id: '636a',
    label: '6.36a',
    tex: String.raw`3^{1-2x} = 4^x`,
    steps: {
      vi: [
        { k: 'Điều kiện', v: r`Xác định với mọi $x \in \mathbb{R}$.` },
        { k: 'Biến đổi', v: r`Lấy $\ln$ hai vế: $(1 - 2x)\ln 3 = x\ln 4$.` },
        { k: 'Nghiệm ứng viên', v: r`$\ln 3 = x(\ln 4 + 2\ln 3) = x\ln 36 \Rightarrow x = \dfrac{\ln 3}{\ln 36}$.` },
        { k: 'Kiểm tra / đổi chiều', v: r`Phương trình không có điều kiện hạn chế nên nhận nghiệm.` },
        { k: 'Kết luận', v: r`$x = \log_{36} 3 \approx 0{,}3066$.` },
      ],
      en: [
        { k: 'Condition', v: r`Defined for all $x \in \mathbb{R}$.` },
        { k: 'Transform', v: r`Take $\ln$ of both sides: $(1 - 2x)\ln 3 = x\ln 4$.` },
        { k: 'Candidate root', v: r`$\ln 3 = x(\ln 4 + 2\ln 3) = x\ln 36 \Rightarrow x = \dfrac{\ln 3}{\ln 36}$.` },
        { k: 'Check / sign', v: r`No domain restriction for this equation.` },
        { k: 'Conclusion', v: r`$x = \log_{36} 3 \approx 0.3066$.` },
      ],
    },
  },
  {
    id: '636b',
    label: '6.36b',
    tex: String.raw`\log_3(x+1) + \log_3(x+4) = 2`,
    steps: {
      vi: [
        { k: 'Điều kiện', v: r`$x + 1 > 0$ và $x + 4 > 0 \iff x > -1$.` },
        { k: 'Biến đổi', v: r`$\log_3[(x+1)(x+4)] = 2 \iff (x+1)(x+4) = 9 \iff x^2 + 5x - 5 = 0$.` },
        { k: 'Nghiệm ứng viên', v: r`$x = \dfrac{-5 + 3\sqrt{5}}{2} \approx 0{,}854$ và $x = \dfrac{-5 - 3\sqrt{5}}{2} \approx -5{,}854$.` },
        { k: 'Kiểm tra điều kiện', v: r`So với $x > -1$: loại nghiệm $\dfrac{-5 - 3\sqrt{5}}{2}$.` },
        { k: 'Kết luận', v: r`$x = \dfrac{-5 + 3\sqrt{5}}{2}$.` },
      ],
      en: [
        { k: 'Condition', v: r`$x + 1 > 0$ and $x + 4 > 0 \iff x > -1$.` },
        { k: 'Transform', v: r`$\log_3[(x+1)(x+4)] = 2 \iff (x+1)(x+4) = 9 \iff x^2 + 5x - 5 = 0$.` },
        { k: 'Candidate roots', v: r`$x = \dfrac{-5 + 3\sqrt{5}}{2} \approx 0.854$ and $x = \dfrac{-5 - 3\sqrt{5}}{2} \approx -5.854$.` },
        { k: 'Check condition', v: r`Against $x > -1$: reject $\dfrac{-5 - 3\sqrt{5}}{2}$.` },
        { k: 'Conclusion', v: r`$x = \dfrac{-5 + 3\sqrt{5}}{2}$.` },
      ],
    },
  },
  {
    id: '637a',
    label: '6.37a',
    tex: String.raw`y = \sqrt{4^x - 2^{x+1}}`,
    steps: {
      vi: [
        { k: 'Điều kiện', v: r`Biểu thức trong căn không âm: $4^x - 2^{x+1} \ge 0$.` },
        { k: 'Biến đổi', v: r`$2^x(2^x - 2) \ge 0$.` },
        { k: 'Rút gọn', v: r`Vì $2^x > 0$ với mọi $x$, ta được $2^x - 2 \ge 0 \iff 2^x \ge 2$.` },
        { k: 'Giữ / đổi chiều', v: r`Cơ số $2 > 1$ nên giữ chiều: $x \ge 1$ (có dấu bằng).` },
        { k: 'Kết luận', v: r`$D = [1; +\infty)$.` },
      ],
      en: [
        { k: 'Condition', v: r`Inside the square root must be non-negative: $4^x - 2^{x+1} \ge 0$.` },
        { k: 'Transform', v: r`$2^x(2^x - 2) \ge 0$.` },
        { k: 'Simplify', v: r`Since $2^x > 0$ for all $x$, we need $2^x - 2 \ge 0 \iff 2^x \ge 2$.` },
        { k: 'Keep / reverse', v: r`Base $2 > 1$ keeps the sign: $x \ge 1$ (equality included).` },
        { k: 'Conclusion', v: r`$D = [1; +\infty)$.` },
      ],
    },
  },
  {
    id: '637b',
    label: '6.37b',
    tex: String.raw`y = \ln(1 - \ln x)`,
    steps: {
      vi: [
        { k: 'Điều kiện', v: r`Lôgarit trong: $x > 0$. Lôgarit ngoài: $1 - \ln x > 0$.` },
        { k: 'Biến đổi', v: r`$\ln x < 1 = \ln e$.` },
        { k: 'Giữ / đổi chiều', v: r`Cơ số $e > 1$ nên giữ chiều: $x < e$.` },
        { k: 'Giao điều kiện', v: r`Kết hợp $x > 0$ và $x < e$.` },
        { k: 'Kết luận', v: r`$D = (0; e)$.` },
      ],
      en: [
        { k: 'Condition', v: r`Inner log: $x > 0$. Outer log: $1 - \ln x > 0$.` },
        { k: 'Transform', v: r`$\ln x < 1 = \ln e$.` },
        { k: 'Keep / reverse', v: r`Base $e > 1$ keeps the sign: $x < e$.` },
        { k: 'Intersect', v: r`Combine $x > 0$ and $x < e$.` },
        { k: 'Conclusion', v: r`$D = (0; e)$.` },
      ],
    },
  },
  {
    id: 'vd4',
    label: 'Bài 21 · VD4',
    tex: String.raw`\log_3(x+1) = \log_3(x^2 - 1)`,
    steps: {
      vi: [
        { k: 'Điều kiện', v: r`$x + 1 > 0$ và $x^2 - 1 > 0 \iff x > 1$.` },
        { k: 'Biến đổi', v: r`Bỏ lôgarit cùng cơ số: $x + 1 = x^2 - 1 \iff x^2 - x - 2 = 0$.` },
        { k: 'Nghiệm ứng viên', v: r`$x = 2$ hoặc $x = -1$.` },
        { k: 'Kiểm tra điều kiện', v: r`Chỉ $x = 2$ thoả $x > 1$; loại $x = -1$.` },
        { k: 'Kết luận', v: r`$x = 2$.` },
      ],
      en: [
        { k: 'Condition', v: r`$x + 1 > 0$ and $x^2 - 1 > 0 \iff x > 1$.` },
        { k: 'Transform', v: r`Same base: $x + 1 = x^2 - 1 \iff x^2 - x - 2 = 0$.` },
        { k: 'Candidate roots', v: r`$x = 2$ or $x = -1$.` },
        { k: 'Check condition', v: r`Only $x = 2$ satisfies $x > 1$; reject $x = -1$.` },
        { k: 'Conclusion', v: r`$x = 2$.` },
      ],
    },
  },
  {
    id: '622d',
    label: 'Bài 21 · 6.22d',
    tex: String.raw`\log_{0.5}(x+7) \ge \log_{0.5}(2x-1)`,
    steps: {
      vi: [
        { k: 'Điều kiện', v: r`$x + 7 > 0$ và $2x - 1 > 0 \iff x > \dfrac{1}{2}$.` },
        { k: 'Đổi chiều', v: r`Cơ số $0{,}5 \in (0; 1)$ nên ĐỔI chiều: $x + 7 \le 2x - 1$.` },
        { k: 'Giải', v: r`$x \ge 8$.` },
        { k: 'Giao điều kiện', v: r`Giao $x \ge 8$ với $x > \dfrac{1}{2}$.` },
        { k: 'Kết luận', v: r`$S = [8; +\infty)$.` },
      ],
      en: [
        { k: 'Condition', v: r`$x + 7 > 0$ and $2x - 1 > 0 \iff x > \dfrac{1}{2}$.` },
        { k: 'Reverse sign', v: r`Base $0.5 \in (0; 1)$ REVERSES the sign: $x + 7 \le 2x - 1$.` },
        { k: 'Solve', v: r`$x \ge 8$.` },
        { k: 'Intersect', v: r`Intersect $x \ge 8$ with $x > \dfrac{1}{2}$.` },
        { k: 'Conclusion', v: r`$S = [8; +\infty)$.` },
      ],
    },
  },
];

export const EqIneqRecapCanvas: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [selectedId, setSelectedId] = useState('636b');
  const [formType, setFormType] = useState<'eq-exp' | 'eq-log' | 'ineq-exp' | 'ineq-log'>('ineq-log');
  const [baseKind, setBaseKind] = useState<'gt1' | 'lt1'>('lt1');

  const prob = RECAP_PROBLEMS.find((p) => p.id === selectedId) ?? RECAP_PROBLEMS[0];

  const advice = useMemo(() => {
    if (formType === 'eq-exp') {
      return lang === 'vi'
        ? 'Đưa về cùng cơ số nếu được ($a^u = a^v \\iff u = v$). Nếu khác cơ số (như 6.36a), lấy $\\ln$ hoặc $\\log$ hai vế. Không cần đổi chiều dấu bằng.'
        : 'Rewrite with the same base when possible ($a^u = a^v \\iff u = v$). With different bases (like 6.36a), take $\\ln$ or $\\log$ of both sides.';
    }
    if (formType === 'eq-log') {
      return lang === 'vi'
        ? 'Bước 1: Đặt điều kiện mọi biểu thức trong lôgarit $> 0$. Bước 2: Dùng định nghĩa $\\log_a u = b \\iff u = a^b$ hoặc cùng cơ số. Bước 3: Kiểm tra lại điều kiện để loại nghiệm ngoại lai.'
        : 'Step 1: Require every log argument $> 0$. Step 2: Use $\\log_a u = b \\iff u = a^b$ or matching bases. Step 3: Check conditions to reject extraneous roots.';
    }
    if (formType === 'ineq-exp') {
      return baseKind === 'gt1'
        ? lang === 'vi'
          ? 'Cơ số $a > 1$: đưa về cùng cơ số và GIỮ nguyên chiều bất đẳng thức ($a^u > a^v \\iff u > v$).'
          : 'Base $a > 1$: match bases and KEEP the inequality sign ($a^u > a^v \\iff u > v$).'
        : lang === 'vi'
        ? 'Cơ số $0 < a < 1$: đưa về cùng cơ số và ĐỔI chiều bất đẳng thức ($a^u > a^v \\iff u < v$).'
        : 'Base $0 < a < 1$: match bases and REVERSE the inequality sign ($a^u > a^v \\iff u < v$).';
    }
    // ineq-log
    return baseKind === 'gt1'
      ? lang === 'vi'
        ? 'Bước 1: Đặt điều kiện $u > 0, v > 0$. Bước 2: Cơ số $a > 1$ nên GIỮ chiều ($u > v$). Bước 3: Giao với điều kiện ban đầu.'
        : 'Step 1: Require $u > 0, v > 0$. Step 2: Base $a > 1$ KEEPS the sign ($u > v$). Step 3: Intersect with the initial domain.'
      : lang === 'vi'
      ? 'Bước 1: Đặt điều kiện $u > 0, v > 0$. Bước 2: Cơ số $0 < a < 1$ nên ĐỔI chiều ($u < v$). Bước 3: Giao với điều kiện ban đầu.'
      : 'Step 1: Require $u > 0, v > 0$. Step 2: Base $0 < a < 1$ REVERSES the sign ($u < v$). Step 3: Intersect with the initial domain.';
  }, [formType, baseKind, lang]);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {lang === 'vi'
            ? 'Chọn một bài để xem quy trình từng bước: điều kiện → biến đổi → kiểm tra → kết luận.'
            : 'Choose a problem to walk through its steps: condition → transform → check → conclusion.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setSelectedId('636b');
            setFormType('ineq-log');
            setBaseKind('lt1');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* Problem tabs */}
      <div className="flex flex-wrap gap-2">
        {RECAP_PROBLEMS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={`px-3 py-1.5 min-h-[38px] text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              selectedId === p.id
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-2.5">
        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
          <MathFormula tex={prob.tex} display />
        </div>
        <ol className="space-y-2">
          {prob.steps[lang].map((st, idx) => (
            <li
              key={idx}
              className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-sm py-1.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
            >
              <span className="shrink-0 text-xs font-semibold text-blue-700 dark:text-blue-300 sm:w-36">
                {idx + 1}. {st.k}
              </span>
              <span className="text-slate-700 dark:text-slate-200">
                <RichText text={st.v} inline />
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* Decision tool */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-3">
        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          {lang === 'vi' ? 'Công cụ quyết định nhanh' : 'Quick decision helper'}
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'eq-exp', vi: 'PT mũ', en: 'Exp. eq' },
            { id: 'eq-log', vi: 'PT lôgarit', en: 'Log eq' },
            { id: 'ineq-exp', vi: 'BPT mũ', en: 'Exp. ineq' },
            { id: 'ineq-log', vi: 'BPT lôgarit', en: 'Log ineq' },
          ].map((ft) => (
            <button
              key={ft.id}
              type="button"
              onClick={() => setFormType(ft.id as typeof formType)}
              className={`px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                formType === ft.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
              }`}
            >
              {lang === 'vi' ? ft.vi : ft.en}
            </button>
          ))}
          {(formType === 'ineq-exp' || formType === 'ineq-log') && (
            <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-600 overflow-hidden">
              <button
                type="button"
                onClick={() => setBaseKind('gt1')}
                className={`px-3 py-1.5 min-h-[38px] text-xs font-semibold cursor-pointer ${
                  baseKind === 'gt1'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                a &gt; 1
              </button>
              <button
                type="button"
                onClick={() => setBaseKind('lt1')}
                className={`px-3 py-1.5 min-h-[38px] text-xs font-semibold cursor-pointer ${
                  baseKind === 'lt1'
                    ? 'bg-amber-600 text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                0 &lt; a &lt; 1
              </button>
            </div>
          )}
        </div>
        <div className="text-sm text-slate-800 dark:text-slate-100 rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3">
          <RichText text={advice} inline />
        </div>
      </div>
    </div>
  );
};
