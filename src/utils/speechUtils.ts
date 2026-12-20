/**
 * Speech, IPA normalization, diacritic stripping, pronunciation scoring,
 * LaTeX-to-Speech converter, and student math shorthand to LaTeX converter.
 */

export function normalizeIpa(s: string): string {
  return s
    .replace(/[\u0300-\u036F]/g, '')
    .replace(/ɚ/g, 'ər')
    .replace(/ɝ/g, 'ɜr');
}

export function stripVietnameseDiacritics(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036F]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export interface WordDiff {
  word: string;
  matched: boolean;
}

export interface PronunciationResult {
  score: number; // 0..100
  heard: string;
  diff: WordDiff[];
}

function cleanWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/-/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function scorePronunciation(expected: string, actual: string): PronunciationResult {
  const expWords = cleanWords(expected);
  const actWords = cleanWords(actual);
  if (expWords.length === 0) return { score: 0, heard: actual, diff: [] };

  // LCS / ordered word match to reward words spoken in order
  const m = expWords.length;
  const n = actWords.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (expWords[i] === actWords[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const matchedFlags = Array(m).fill(false);
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (expWords[i] === actWords[j]) {
      matchedFlags[i] = true;
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }

  const matchedCount = matchedFlags.filter(Boolean).length;
  const score = Math.round((matchedCount / m) * 100);
  const diff: WordDiff[] = expWords.map((word, idx) => ({
    word,
    matched: matchedFlags[idx],
  }));

  return { score, heard: actual, diff };
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function intToWords(n: number): string {
  if (!Number.isInteger(n) || n < 0) return String(n);
  if (n < 20) return ONES[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    return o === 0 ? TENS[t] : `${TENS[t]}-${ONES[o]}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return rem === 0 ? `${ONES[h]} hundred` : `${ONES[h]} hundred ${intToWords(rem)}`;
  }
  if (n < 1_000_000) {
    const th = Math.floor(n / 1000);
    const rem = n % 1000;
    return rem === 0 ? `${intToWords(th)} thousand` : `${intToWords(th)} thousand ${intToWords(rem)}`;
  }
  return String(n);
}

const FRAC_DENOMS: Record<string, string> = {
  '2': 'half',
  '3': 'third',
  '4': 'fourth',
  '5': 'fifth',
  '6': 'sixth',
  '7': 'seventh',
  '8': 'eighth',
  '9': 'ninth',
  '10': 'tenth',
};

function readBraceArg(s: string, pos: number): { content: string; end: number } | null {
  while (pos < s.length && s[pos] === ' ') pos += 1;
  if (pos >= s.length) return null;
  if (s[pos] === '{') {
    let depth = 1;
    let i = pos + 1;
    while (i < s.length && depth > 0) {
      if (s[i] === '{') depth += 1;
      else if (s[i] === '}') depth -= 1;
      i += 1;
    }
    return { content: s.slice(pos + 1, i - 1), end: i };
  }
  // Single command like \alpha or single char
  if (s[pos] === '\\') {
    const m = s.slice(pos).match(/^\\[a-zA-Z]+/);
    if (m) return { content: m[0], end: pos + m[0].length };
  }
  return { content: s[pos], end: pos + 1 };
}

function replaceCommandWithArg(input: string, cmd: string, fn: (arg: string) => string): string {
  let s = input;
  let idx = s.indexOf(cmd);
  let safety = 0;
  while (idx !== -1 && safety < 50) {
    safety += 1;
    const afterCmd = idx + cmd.length;
    if (afterCmd < s.length && /[a-zA-Z]/.test(s[afterCmd])) {
      idx = s.indexOf(cmd, afterCmd);
      continue;
    }
    const arg = readBraceArg(s, afterCmd);
    if (!arg) break;
    s = s.slice(0, idx) + fn(arg.content) + s.slice(arg.end);
    idx = s.indexOf(cmd);
  }
  return s;
}

function replaceCommandWithTwoArgs(
  input: string,
  cmd: string,
  fn: (a: string, b: string) => string
): string {
  let s = input;
  let idx = s.indexOf(cmd);
  let safety = 0;
  while (idx !== -1 && safety < 50) {
    safety += 1;
    const afterCmd = idx + cmd.length;
    if (afterCmd < s.length && /[a-zA-Z]/.test(s[afterCmd])) {
      idx = s.indexOf(cmd, afterCmd);
      continue;
    }
    const a1 = readBraceArg(s, afterCmd);
    if (!a1) break;
    const a2 = readBraceArg(s, a1.end);
    if (!a2) break;
    s = s.slice(0, idx) + fn(a1.content, a2.content) + s.slice(a2.end);
    idx = s.indexOf(cmd);
  }
  return s;
}

function readOrdinalRoot(n: string): string {
  const t = n.trim();
  if (t === '2') return 'square root';
  if (t === '3') return 'cube root';
  if (t === '4') return 'fourth root';
  if (t === '5') return 'fifth root';
  return `${t}th root`;
}

function formatNumberSpeech(numStr: string): string {
  const cleaned = numStr.replace(/\\,/g, '').replace(/,/g, '');
  if (cleaned.includes('.')) {
    const [intPart, decPart] = cleaned.split('.');
    const intWords = /^\d+$/.test(intPart) ? intToWords(Number(intPart)) : intPart;
    const decWords = decPart
      .split('')
      .map((d) => ONES[Number(d)] ?? d)
      .join(' ');
    return `${intWords} point ${decWords}`;
  }
  if (/^\d+$/.test(cleaned) && cleaned.length <= 6) {
    return intToWords(Number(cleaned));
  }
  return cleaned;
}

export function latexToSpeech(rawTex: string): string {
  let s = rawTex.trim();

  // Handle piecewise cases
  s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_m, inner: string) => {
    const rows = inner
      .split('\\\\')
      .map((row) => row.replace(/&/g, ' if ').trim())
      .filter(Boolean);
    return `defined piecewise: ${rows.join('; ')}`;
  });

  // Vietnamese decimal comma inside braces 0{,}5 -> 0.5
  s = s.replace(/(\d)\{,\}(\d)/g, '$1.$2');
  // Thousands separator like 5\,243 or 5{,}243
  s = s.replace(/(\d)\\,(\d{3})\b/g, '$1$2');
  s = s.replace(/\\left|\\right/g, '');
  s = s.replace(/\\quad|\\qquad|\\;|\\!|\\,/g, ' ');

  // Specific nested root pattern from Ex 6.28
  s = s.replace(
    /\\sqrt\{x\\sqrt\{x\\sqrt\{x\}\}\}/g,
    ' the square root of x times the square root of x times the square root of x, end of roots '
  );

  // Units
  s = s.replace(/\\mu\\text\{g\/m\}\^3/g, ' micrograms per cubic meter ');
  s = s.replace(/\\text\{kWh\}/g, ' kilowatt hours ');
  s = s.replace(/\\text\{m\/s\}/g, ' meters per second ');
  s = s.replace(/\\text\{m\}\^2/g, ' square meters ');
  s = s.replace(/\\text\{km\}/g, ' kilometers ');
  s = s.replace(/\\text\{m\}/g, ' meters ');
  s = s.replace(/\\text\{s\}/g, ' seconds ');
  s = replaceCommandWithArg(s, '\\text', (a) => ` ${a} `);

  // Domain notation D = [a; +∞) / (a; b)
  s = s.replace(/D\s*=\s*/g, ' the domain is ');

  // Intervals containing ;
  s = s.replace(
    /(\[|\()\s*([^;()\[\]]+?)\s*;\s*([^;()\[\]]+?)\s*(\]|\))/g,
    (_m, open: string, a: string, b: string, close: string) => {
      const aSpeech = latexToSpeech(a);
      const bSpeech = latexToSpeech(b);
      if (open === '[' && close === ']') {
        return ` the closed interval from ${aSpeech} to ${bSpeech} `;
      }
      if (open === '(' && close === ')') {
        return ` the open interval from ${aSpeech} to ${bSpeech} `;
      }
      if (open === '[' && close === ')') {
        return b.includes('\\infty')
          ? ` the closed interval from ${aSpeech} to ${bSpeech} `
          : ` the interval from ${aSpeech}, included, to ${bSpeech}, excluded `;
      }
      return ` the interval from ${aSpeech}, excluded, to ${bSpeech}, included `;
    }
  );

  // Sets \{ ... \}
  s = s.replace(/\\\{([^}]*)\\\}/g, (_m, inner: string) => ` the set containing ${inner.replace(/;/g, ' and ')} `);

  // Fractions: handle \dfrac and \frac
  const handleFrac = (num: string, den: string): string => {
    const nt = num.trim();
    const dt = den.trim();
    if (/^\d+$/.test(nt) && /^\d+$/.test(dt) && FRAC_DENOMS[dt]) {
      if (nt === '1') return ` one ${FRAC_DENOMS[dt]} `;
      return ` ${intToWords(Number(nt))} ${FRAC_DENOMS[dt]}s `;
    }
    return ` ${latexToSpeech(nt)}, over ${latexToSpeech(dt)}, `;
  };
  s = replaceCommandWithTwoArgs(s, '\\dfrac', handleFrac);
  s = replaceCommandWithTwoArgs(s, '\\frac', handleFrac);

  // nth roots \sqrt[n]{A}
  s = s.replace(/\\sqrt\[([^\]]+)\]\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, (_m, n: string, inner: string) => {
    return ` the ${readOrdinalRoot(n)} of ${latexToSpeech(inner)} `;
  });
  s = replaceCommandWithArg(s, '\\sqrt', (inner) => ` the square root of ${latexToSpeech(inner)} `);

  // Logarithms with base: \log_{a} ... or \log_a ...
  s = s.replace(/\\log_\{([^}]+)\}/g, (_m, base: string) => ` log base ${latexToSpeech(base)} of `);
  s = s.replace(/\\log_([a-zA-Z0-9])/g, (_m, base: string) => ` log base ${latexToSpeech(base)} of `);
  s = s.replace(/\\log\b/g, ' log of ');
  s = s.replace(/\\ln\b/g, ' natural log of ');

  // Exponents & subscripts
  s = s.replace(/\^\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, (_m, exp: string) => {
    const t = exp.trim();
    if (t === '2') return ' squared ';
    if (t === '3') return ' cubed ';
    return ` to the power, ${latexToSpeech(t)}, `;
  });
  s = s.replace(/\^([a-zA-Z0-9])/g, (_m, exp: string) => {
    if (exp === '2') return ' squared ';
    if (exp === '3') return ' cubed ';
    return ` to the power ${exp} `;
  });
  s = s.replace(/_\{([^}]+)\}/g, (_m, sub: string) => ` sub ${latexToSpeech(sub)} `);
  s = s.replace(/_([a-zA-Z0-9])/g, (_m, sub: string) => ` sub ${latexToSpeech(sub)} `);

  // Function calls f(x), N(t), etc.
  s = s.replace(/\b([fFgGhHSTPN])\(([a-zA-Z0-9]+)\)/g, '$1 of $2');

  // Symbols & operators
  s = s.replace(/\\mathbb\{R\}/g, ' the set of real numbers ');
  s = s.replace(/\\setminus/g, ' excluding ');
  s = s.replace(/\+\\infty/g, ' plus infinity ');
  s = s.replace(/-\\infty/g, ' minus infinity ');
  s = s.replace(/\\infty/g, ' infinity ');
  s = s.replace(/\\iff/g, ' if and only if ');
  s = s.replace(/\\Rightarrow/g, ' implies ');
  s = s.replace(/\\to/g, ' goes to ');
  s = s.replace(/\\notin/g, ' does not belong to ');
  s = s.replace(/\\in/g, ' belongs to ');
  s = s.replace(/\\forall/g, ' for all ');
  s = s.replace(/\\exists/g, ' there exists ');
  s = s.replace(/\\approx/g, ' is approximately ');
  s = s.replace(/\\ne/g, ' is not equal to ');
  s = s.replace(/\\le/g, ' is less than or equal to ');
  s = s.replace(/\\ge/g, ' is greater than or equal to ');
  s = s.replace(/\\pm/g, ' plus or minus ');
  s = s.replace(/\\cdot|\\times/g, ' times ');
  s = s.replace(/\\alpha/g, ' alpha ');
  s = s.replace(/\\beta/g, ' beta ');
  s = s.replace(/\\uparrow/g, ' increasing ');
  s = s.replace(/\\downarrow/g, ' decreasing ');
  s = s.replace(/\\bullet/g, ' blank ');
  s = s.replace(/%/g, ' percent ');
  s = s.replace(/\\%/g, ' percent ');
  s = s.replace(/✓/g, ' correct ');
  s = s.replace(/✗/g, ' incorrect ');
  s = s.replace(/•/g, ', ');

  // Remove unknown backslash commands silently (never say "backslash")
  s = s.replace(/\\[a-zA-Z]+/g, ' ');
  s = s.replace(/[{}]/g, ' ');

  // Comparisons and arithmetic
  s = s.replace(/=/g, ' equals ');
  s = s.replace(/</g, ' is less than ');
  s = s.replace(/>/g, ' is greater than ');
  s = s.replace(/\+/g, ' plus ');
  s = s.replace(/:/g, ' divided by ');
  // Leading / post-open unary minus
  s = s.replace(/(^|[(,;]|equals|power,|of)\s*-\s*/g, '$1 negative ');
  s = s.replace(/-/g, ' minus ');

  // Format standalone numbers
  s = s.replace(/\b\d+\.\d+\b|\b\d+\b/g, (m) => formatNumberSpeech(m));

  return s.replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').replace(/,\s*,/g, ',').trim();
}

/**
 * Converts a RichText string (with $...$ and $$...$$ and optional |tables|) into readable English speech paragraphs.
 */
export function richTextToSpeechParagraphs(text: string): Array<{ display: string; spoken: string }> {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  const out: Array<{ display: string; spoken: string }> = [];

  let i = 0;
  while (i < lines.length) {
    if (lines[i].trim().startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const rows = tableLines
        .map((r) => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()))
        .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)));
      if (rows.length >= 1) {
        const headers = rows[0];
        for (let r = 1; r < rows.length; r += 1) {
          const rowText = rows[r]
            .map((cell, c) => `${headers[c] || ''}: ${convertInlineMathForSpeech(cell)}`)
            .join(', ');
          out.push({ display: rows[r].join(' | '), spoken: rowText });
        }
      }
      continue;
    }

    const line = lines[i].trim();
    out.push({ display: line, spoken: convertInlineMathForSpeech(line) });
    i += 1;
  }

  return out;
}

function convertInlineMathForSpeech(line: string): string {
  return line
    .replace(/\$\$([\s\S]*?)\$\$/g, (_m, tex: string) => ` ${latexToSpeech(tex)} `)
    .replace(/\$([^$]+)\$/g, (_m, tex: string) => ` ${latexToSpeech(tex)} `)
    .replace(/\\\$/g, ' dollars ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Convert student shorthand math in the AI Tutor input into LaTeX when sending.
 */
export function convertUserMathToLatex(input: string): string {
  let s = input;
  // Don't double-wrap text that already has $...$; transform plain shorthand outside or inside sensibly
  s = s.replace(/logb\(\s*([^,]+)\s*,\s*([^)]+)\s*\)/gi, (_m, base: string, val: string) => `\\log_{${base.trim()}} ${val.trim()}`);
  s = s.replace(/log_([0-9a-zA-Z]+)\(([^)]+)\)/gi, (_m, base: string, val: string) => `\\log_{${base}} ${val.trim()}`);
  s = s.replace(/\bln\(([^)]+)\)/gi, (_m, val: string) => `\\ln ${val.trim()}`);
  s = s.replace(/\be\^\(([^)]+)\)/gi, (_m, exp: string) => `e^{${exp.replace(/\*/g, '')}}`);
  s = s.replace(/([a-zA-Z0-9])\^\(([^)]+)\)/g, (_m, base: string, exp: string) => `${base}^{${exp}}`);
  s = s.replace(/>=/g, '\\ge ');
  s = s.replace(/<=/g, '\\le ');
  s = s.replace(/!=/g, '\\ne ');
  return s;
}

/**
 * Console self-tests for latexToSpeech (not displayed in UI).
 */
export function runLatexToSpeechTests(): void {
  const cases = [
    String.raw`x^{\alpha} \cdot y^{\beta} \ne (xy)^{\alpha + \beta}`,
    String.raw`\sqrt{x\sqrt{x\sqrt{x}}} : x^{\frac{5}{8}} = \sqrt[4]{x}`,
    String.raw`\log_a (a^3 b^2) = 3 + 2\log_a b`,
    String.raw`\log_a \dfrac{1}{x} = -\log_a x`,
    String.raw`\log_6 5 = \dfrac{ab}{a + b}`,
    String.raw`y = \log_{0.5} x`,
    String.raw`D = [1; +\infty)`,
    String.raw`A = P\left(1 - \dfrac{r}{100}\right)^n`,
    String.raw`N(t) = N_0 e^{rt}`,
    String.raw`P = \log \dfrac{d + 1}{d}`,
  ];
  if (typeof window !== 'undefined' && (window as unknown as Record<string, unknown>).__L2S_TESTED__) return;
  if (typeof window !== 'undefined') (window as unknown as Record<string, unknown>).__L2S_TESTED__ = true;
  cases.forEach((tex, idx) => {
    console.debug(`[latexToSpeech test ${idx + 1}]`, tex, '->', latexToSpeech(tex));
  });
}
