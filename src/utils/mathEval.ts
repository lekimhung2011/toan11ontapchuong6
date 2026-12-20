/**
 * Safe mathematical expression parser & evaluator (recursive descent).
 * NEVER uses eval() or new Function().
 *
 * Supported:
 *   + - * / ^ (right-associative; ^ binds tighter than unary minus: -x^2 === -(x^2))
 *   Parentheses ( )
 *   Implicit multiplication: 2x, 2(x+1), (x+1)(x-1), x ln(x)
 *   Variables: x, y, t, a, b (plus any custom keys passed in vars)
 *   Constants: e, pi (π)
 *   Functions: sqrt(u), root(n, u), abs(u), exp(u), log(u) (base 10), lg(u) (base 10),
 *              ln(u), logb(base, val)
 *   Decimal comma accepted (e.g., 0,5 or 1,25).
 *   Math domain rules:
 *     - log/ln/lg/logb of <= 0 -> NaN
 *     - logb base <= 0 or === 1 -> NaN
 *     - 0 ^ (<= 0) -> NaN
 *     - negative base ^ non-integer -> NaN
 *     - root(n, x) with even n and x < 0 -> NaN
 */

export type EvalVars = Record<string, number>;

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' };

const FUNCTIONS = new Set(['sqrt', 'root', 'abs', 'exp', 'log', 'lg', 'ln', 'logb']);

function normalizeUnicode(expr: string): string {
  return expr
    .replace(/\u2212/g, '-') // Unicode minus
    .replace(/[\u00D7\u22C5\u00B7]/g, '*') // × ⋅ ·
    .replace(/\u00F7/g, '/') // ÷
    .replace(/:/g, '/')
    .replace(/\u03C0/g, 'pi') // π
    .replace(/\u03B1/g, 'alpha') // α
    .replace(/\u03B2/g, 'beta') // β
    .replace(/\[/g, '(')
    .replace(/\]/g, ')');
}

function tokenize(raw: string): Token[] {
  const s = normalizeUnicode(raw);
  const tokens: Token[] = [];
  let i = 0;

  // Track paren depth and whether we are inside a 2-arg function (logb, root)
  const fnStack: Array<{ name: string | null; commaCount: number }> = [];

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    // Number literal (supports decimal dot or comma when not acting as 2-arg separator)
    if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < s.length && /[0-9]/.test(s[i + 1]))) {
      let numStr = '';
      let hasDot = false;
      while (i < s.length) {
        const c = s[i];
        if (/[0-9]/.test(c)) {
          numStr += c;
          i += 1;
        } else if (c === '.' && !hasDot) {
          hasDot = true;
          numStr += '.';
          i += 1;
        } else if (c === ',' && !hasDot && i + 1 < s.length && /[0-9]/.test(s[i + 1])) {
          // Check if we're inside a 2-arg function with no comma seen yet and there is another comma ahead before ')'
          const top = fnStack[fnStack.length - 1];
          const isTwoArg = top && (top.name === 'logb' || top.name === 'root');
          if (isTwoArg && top.commaCount === 0) {
            // Look ahead at same paren depth to see if there's another comma
            let depth = 0;
            let anotherComma = false;
            for (let j = i + 1; j < s.length; j += 1) {
              if (s[j] === '(') depth += 1;
              else if (s[j] === ')') {
                if (depth === 0) break;
                depth -= 1;
              } else if (s[j] === ',' && depth === 0) {
                anotherComma = true;
                break;
              }
            }
            if (!anotherComma) {
              // This comma is the function argument separator, e.g. logb(2,3)
              break;
            }
          }
          // Otherwise treat as decimal comma, e.g. 0,5 or logb(0,5, x)
          hasDot = true;
          numStr += '.';
          i += 1;
        } else {
          break;
        }
      }
      const value = Number(numStr);
      if (!Number.isFinite(value)) throw new Error('Invalid number');
      tokens.push({ type: 'num', value });
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) {
        id += s[i];
        i += 1;
      }
      const lower = id.toLowerCase();
      // If identifier is multi-letter and not a known function/constant, split into single letters for implicit multiplication (e.g. xy -> x * y)
      if (
        lower.length > 1 &&
        !FUNCTIONS.has(lower) &&
        lower !== 'pi' &&
        lower !== 'alpha' &&
        lower !== 'beta' &&
        lower !== 'n0'
      ) {
        for (let k = 0; k < id.length; k += 1) {
          tokens.push({ type: 'ident', value: id[k] });
        }
      } else {
        tokens.push({ type: 'ident', value: lower });
      }
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }

    if (ch === '(') {
      const prev = tokens[tokens.length - 1];
      const fnName = prev && prev.type === 'ident' && FUNCTIONS.has(prev.value) ? prev.value : null;
      fnStack.push({ name: fnName, commaCount: 0 });
      tokens.push({ type: 'lparen' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      if (fnStack.length > 0) fnStack.pop();
      tokens.push({ type: 'rparen' });
      i += 1;
      continue;
    }

    if (ch === ',' || ch === ';') {
      const top = fnStack[fnStack.length - 1];
      if (top) top.commaCount += 1;
      tokens.push({ type: 'comma' });
      i += 1;
      continue;
    }

    throw new Error(`Unexpected character: ${ch}`);
  }

  return insertImplicitMul(tokens);
}

function insertImplicitMul(raw: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const curr = raw[i];
    if (out.length > 0) {
      const prev = out[out.length - 1];
      const prevEndsValue =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'ident' && !FUNCTIONS.has(prev.value));
      const currStartsValue =
        curr.type === 'num' || curr.type === 'lparen' || curr.type === 'ident';
      if (prevEndsValue && currStartsValue) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(curr);
  }
  return out;
}

function safePow(base: number, exp: number): number {
  if (!Number.isFinite(base) || !Number.isFinite(exp)) return NaN;
  if (base === 0) {
    if (exp <= 0) return NaN;
    return 0;
  }
  if (base < 0) {
    if (Math.abs(exp - Math.round(exp)) > 1e-12) {
      return NaN;
    }
    return Math.pow(base, Math.round(exp));
  }
  const res = Math.pow(base, exp);
  return Number.isFinite(res) ? res : NaN;
}

function safeRoot(n: number, val: number): number {
  if (!Number.isFinite(n) || !Number.isFinite(val)) return NaN;
  const roundedN = Math.round(n);
  if (Math.abs(n - roundedN) > 1e-9 || roundedN <= 0) {
    if (val < 0) return NaN;
    return safePow(val, 1 / n);
  }
  if (roundedN % 2 === 0) {
    if (val < 0) return NaN;
    return Math.pow(val, 1 / roundedN);
  }
  return val < 0 ? -Math.pow(-val, 1 / roundedN) : Math.pow(val, 1 / roundedN);
}

function safeLog(val: number, base?: number): number {
  if (!Number.isFinite(val) || val <= 0) return NaN;
  if (base === undefined) {
    const res = Math.log(val);
    return Number.isFinite(res) ? res : NaN;
  }
  if (!Number.isFinite(base) || base <= 0 || Math.abs(base - 1) < 1e-12) {
    return NaN;
  }
  const res = Math.log(val) / Math.log(base);
  return Number.isFinite(res) ? res : NaN;
}

class Parser {
  private pos = 0;
  constructor(private tokens: Token[], private vars: EvalVars) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  parse(): number {
    if (this.tokens.length === 0) return NaN;
    const val = this.parseAddSub();
    if (this.pos < this.tokens.length) {
      throw new Error('Unexpected trailing token');
    }
    return Number.isFinite(val) ? val : NaN;
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (true) {
      const tok = this.peek();
      if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        this.consume();
        const right = this.parseMulDiv();
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parseUnary();
    while (true) {
      const tok = this.peek();
      if (tok && tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        this.consume();
        const right = this.parseUnary();
        if (tok.value === '*') {
          left = left * right;
        } else {
          left = right === 0 ? NaN : left / right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  // Unary minus binds looser than exponentiation so -x^2 === -(x^2)
  private parseUnary(): number {
    const tok = this.peek();
    if (tok && tok.type === 'op' && tok.value === '+') {
      this.consume();
      return this.parseUnary();
    }
    if (tok && tok.type === 'op' && tok.value === '-') {
      this.consume();
      return -this.parseUnary();
    }
    return this.parsePower();
  }

  private parsePower(): number {
    const base = this.parsePrimary();
    const tok = this.peek();
    if (tok && tok.type === 'op' && tok.value === '^') {
      this.consume();
      // Right-associative; allow unary sign in exponent like e^-x or 2^-3
      const exponent = this.parseUnary();
      return safePow(base, exponent);
    }
    return base;
  }

  private parsePrimary(): number {
    const tok = this.peek();
    if (!tok) throw new Error('Unexpected end of expression');

    if (tok.type === 'num') {
      this.consume();
      return tok.value;
    }

    if (tok.type === 'lparen') {
      this.consume();
      const val = this.parseAddSub();
      const closing = this.consume();
      if (!closing || closing.type !== 'rparen') {
        throw new Error('Missing closing parenthesis');
      }
      return val;
    }

    if (tok.type === 'ident') {
      const name = tok.value;
      this.consume();

      if (FUNCTIONS.has(name)) {
        const next = this.peek();
        if (!next || next.type !== 'lparen') {
          throw new Error(`Expected '(' after ${name}`);
        }
        this.consume();
        const args: number[] = [];
        if (this.peek()?.type !== 'rparen') {
          args.push(this.parseAddSub());
          while (this.peek()?.type === 'comma') {
            this.consume();
            args.push(this.parseAddSub());
          }
        }
        const closing = this.consume();
        if (!closing || closing.type !== 'rparen') {
          throw new Error(`Missing ')' after ${name} arguments`);
        }
        return this.evalFunction(name, args);
      }

      if (name === 'e') return Math.E;
      if (name === 'pi') return Math.PI;
      if (Object.prototype.hasOwnProperty.call(this.vars, name)) {
        return this.vars[name];
      }
      throw new Error(`Unknown identifier: ${name}`);
    }

    throw new Error('Invalid syntax');
  }

  private evalFunction(name: string, args: number[]): number {
    switch (name) {
      case 'sqrt':
        if (args.length !== 1) throw new Error('sqrt takes 1 argument');
        return args[0] < 0 ? NaN : Math.sqrt(args[0]);
      case 'root':
        if (args.length !== 2) throw new Error('root takes 2 arguments');
        return safeRoot(args[0], args[1]);
      case 'abs':
        if (args.length !== 1) throw new Error('abs takes 1 argument');
        return Math.abs(args[0]);
      case 'exp':
        if (args.length !== 1) throw new Error('exp takes 1 argument');
        return Math.exp(args[0]);
      case 'ln':
        if (args.length !== 1) throw new Error('ln takes 1 argument');
        return safeLog(args[0]);
      case 'log':
      case 'lg':
        if (args.length !== 1) throw new Error(`${name} takes 1 argument`);
        return safeLog(args[0], 10);
      case 'logb':
        if (args.length !== 2) throw new Error('logb takes 2 arguments');
        return safeLog(args[1], args[0]);
      default:
        throw new Error(`Unknown function: ${name}`);
    }
  }
}

export function evalExpr(expr: string, vars: EvalVars = {}): number {
  if (!expr || !expr.trim()) return NaN;
  try {
    const tokens = tokenize(expr);
    const parser = new Parser(tokens, vars);
    const val = parser.parse();
    return Number.isFinite(val) ? val : NaN;
  } catch {
    return NaN;
  }
}

export function hasSyntaxError(expr: string, varNames: string[] = ['x', 'y', 't', 'a', 'b', 'alpha', 'beta']): string | null {
  if (!expr.trim()) return null;
  try {
    const tokens = tokenize(expr);
    const dummyVars: EvalVars = {};
    for (const v of varNames) dummyVars[v] = 2.3;
    new Parser(tokens, dummyVars).parse();
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : 'Syntax error';
  }
}

export interface IdentityCheckSample {
  vars: { x: number; y: number; a: number; b: number; alpha: number; beta: number };
  lhs: number;
  rhs: number;
  match: boolean;
  relError: number;
}

export interface IdentityCheckResult {
  valid: boolean;
  allMatch: boolean;
  samples: IdentityCheckSample[];
  firstMismatch: IdentityCheckSample | null;
  error?: string;
}

export function verifyIdentity(lhsExpr: string, rhsExpr: string): IdentityCheckResult {
  const lhsErr = hasSyntaxError(lhsExpr);
  if (lhsErr) return { valid: false, allMatch: false, samples: [], firstMismatch: null, error: lhsErr };
  const rhsErr = hasSyntaxError(rhsExpr);
  if (rhsErr) return { valid: false, allMatch: false, samples: [], firstMismatch: null, error: rhsErr };

  const samples: IdentityCheckSample[] = [];
  let attempts = 0;

  while (samples.length < 6 && attempts < 80) {
    attempts += 1;
    const randPos = () => +(0.3 + Math.random() * 6.5).toFixed(2);
    const randBase = () => {
      let v = +(1.2 + Math.random() * 4.8).toFixed(2);
      if (Math.random() < 0.28) v = +(0.25 + Math.random() * 0.6).toFixed(2);
      if (Math.abs(v - 1) < 0.15) v = 2.5;
      return v;
    };
    const vars = {
      x: randPos(),
      y: randPos(),
      a: randBase(),
      b: randBase(),
      alpha: +((Math.random() * 3) - 1.1).toFixed(2),
      beta: +((Math.random() * 3) - 1.1).toFixed(2),
    };
    const lhs = evalExpr(lhsExpr, vars);
    const rhs = evalExpr(rhsExpr, vars);
    if (!Number.isFinite(lhs) || !Number.isFinite(rhs)) continue;

    const denom = Math.max(1, Math.abs(lhs), Math.abs(rhs));
    const relError = Math.abs(lhs - rhs) / denom;
    const match = relError < 1e-9;
    samples.push({ vars, lhs, rhs, match, relError });
  }

  if (samples.length === 0) {
    return {
      valid: false,
      allMatch: false,
      samples: [],
      firstMismatch: null,
      error: 'No valid points found in the domain.',
    };
  }

  const firstMismatch = samples.find((s) => !s.match) ?? null;
  return {
    valid: true,
    allMatch: firstMismatch === null,
    samples,
    firstMismatch,
  };
}

/**
 * Parse a short-answer numeric string (supports comma decimal, Unicode minus, fractions a/b).
 */
export function parseStudentNumber(input: string): number {
  const cleaned = input
    .trim()
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/\u2212/g, '-');
  if (!cleaned) return NaN;
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(cleaned)) {
    const [num, den] = cleaned.split('/').map(Number);
    return den === 0 ? NaN : num / den;
  }
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

export function formatNum(n: number, lang: 'vi' | 'en', maxDecimals = 4): string {
  if (!Number.isFinite(n)) return '—';
  const rounded = Math.abs(n) < 1e-12 ? 0 : +n.toFixed(maxDecimals);
  const str = String(rounded);
  return lang === 'vi' ? str.replace('.', ',') : str;
}
