import type { QuizQuestion } from '../types/quiz';

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Normalizes user input & expected answer for forgiving macroeconomics numeric/text matching.
 * Handles spaces, currency/percent symbols, and Lithuanian comma decimals.
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[€$%\s\u00a0]/g, '')
    .replace(/,/g, '.');
}

export function isAnswerMatch(userRaw: string, expectedRaw: string): boolean {
  const u = normalizeAnswer(userRaw);
  const e = normalizeAnswer(expectedRaw);
  if (!u) return false;
  if (u === e) return true;

  const uNum = Number(u);
  const eNum = Number(e);
  if (!Number.isNaN(uNum) && !Number.isNaN(eNum)) {
    // Allow tiny rounding tolerance (e.g. 0.02)
    return Math.abs(uNum - eNum) <= 0.02;
  }
  return false;
}

export function calculateKahootPoints(
  isCorrect: boolean,
  remainingSec: number,
  totalSec: number,
  streak: number
): number {
  if (!isCorrect) return 0;
  const speedRatio = totalSec > 0 ? Math.max(0, Math.min(1, remainingSec / totalSec)) : 0.7;
  const base = Math.round(500 + speedRatio * 500);
  const multiplier = 1 + Math.min(streak, 5) * 0.1;
  return Math.round(base * multiplier);
}

function dedupeOptions(options: { label: string; text: string }[], correctIndex?: number) {
  const seen = new Set<string>();
  const kept: { opt: { label: string; text: string }; originalIndex: number }[] = [];
  for (let i = 0; i < options.length; i++) {
    const key = options[i].text.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push({ opt: options[i], originalIndex: i });
  }
  const newCorrectIndex =
    correctIndex === undefined ? undefined : kept.findIndex((k) => k.originalIndex === correctIndex);
  return {
    options: kept.map((k, i) => ({ label: String.fromCharCode(97 + i), text: k.opt.text })),
    correctIndex: newCorrectIndex === -1 ? correctIndex : newCorrectIndex,
  };
}

function parseNumericAnswer(raw: string): number | null {
  const n = Number(normalizeAnswer(raw));
  return Number.isFinite(n) ? n : null;
}

function formatLikeExample(value: number, example: string): string {
  const ex = example.trim();
  if (/^-?\d+$/.test(ex)) return String(Math.round(value));
  const dec = (ex.split(/[.,]/)[1] || '').length;
  if (dec > 0) return value.toFixed(dec).replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
  // default: keep it neat
  if (Math.abs(value - Math.round(value)) < 1e-9) return String(Math.round(value));
  return String(Number(value.toFixed(2))).replace(/\.0+$/, '');
}

function uniqueNumericDistractors(correctRaw: string, count: number): string[] {
  const correct = parseNumericAnswer(correctRaw);
  if (correct === null) return [];
  const out: string[] = [];
  const seen = new Set<string>([normalizeAnswer(correctRaw)]);
  const isInt = /^-?\d+$/.test(correctRaw.trim());
  const abs = Math.abs(correct);

  const push = (v: number) => {
    if (!Number.isFinite(v)) return;
    const s = formatLikeExample(v, correctRaw);
    const key = normalizeAnswer(s);
    if (!key || seen.has(key)) return;
    // avoid negative when original is non-negative and small-ish
    if (correct >= 0 && v < 0 && abs <= 1000) return;
    seen.add(key);
    out.push(s);
  };

  const deltas: number[] = [];
  if (correct === 0) {
    deltas.push(1, 2, -1, 5, 10);
  } else if (isInt && abs <= 5) {
    deltas.push(1, -1, 2, -2, 3, -3, 5);
  } else if (isInt && abs <= 20) {
    deltas.push(1, -1, 2, -2, 5, -5, 10);
  } else {
    const step = Math.max(1, Math.round(abs * 0.1));
    const step2 = Math.max(1, Math.round(abs * 0.25));
    deltas.push(step, -step, step2, -step2, step + 1, -(step + 1), Math.round(abs * 0.5));
    // common percent/decimal mistakes
    if (abs > 1) { push(correct / 2); push(correct * 2); }
  }
  // also sign/rounding mistakes
  push(-correct);
  push(correct + Math.max(1, Math.round(abs * 0.05)));
  push(correct - Math.max(1, Math.round(abs * 0.05)));

  for (const d of deltas) {
    push(correct + d);
    if (out.length >= count) break;
  }
  // fill with deterministic-ish offsets
  let k = 1;
  while (out.length < count && k < 50) {
    push(correct + (isInt ? k * 3 + 1 : k * Math.max(1, abs * 0.15)));
    if (out.length >= count) break;
    push(correct - (isInt ? k * 3 + 1 : k * Math.max(1, abs * 0.15)));
    k++;
  }
  return out.slice(0, count);
}

const FALLBACK_TEXT_DISTRACTORS = [
  'Padidės',
  'Sumažės',
  'Nepasikeis',
  'Neaišku / trūksta duomenų',
  'Taip',
  'Ne',
];

function textDistractors(correctRaw: string, pool: string[], count: number): string[] {
  const correctKey = normalizeAnswer(correctRaw);
  const out: string[] = [];
  const seen = new Set<string>([correctKey]);
  const add = (v: string) => {
    const key = normalizeAnswer(v);
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push(v);
  };

  // Contextual opposites
  const lower = correctRaw.trim().toLowerCase();
  if (lower === 'taip') add('Ne');
  if (lower === 'ne') add('Taip');
  if (lower.includes('padid')) { add('Sumažės'); add('Nepasikeis'); }
  if (lower.includes('sumaž')) { add('Padidės'); add('Nepasikeis'); }

  for (const cand of pool) add(cand);
  for (const cand of FALLBACK_TEXT_DISTRACTORS) add(cand);
  return out.slice(0, count);
}

function collectTextAnswerPool(allQuestions: QuizQuestion[]): string[] {
  const pool: string[] = [];
  for (const q of allQuestions) {
    const answers: string[] = [];
    if (q.type === 'fill_in') {
      if (q.answer) answers.push(q.answer);
      if (q.subQuestions) answers.push(...q.subQuestions.map((s) => s.answer));
    } else if (q.type === 'numeric_group' && q.subQuestions) {
      answers.push(...q.subQuestions.map((s) => s.answer));
    }
    for (const a of answers) {
      if (parseNumericAnswer(a) === null && a.trim().length <= 60) pool.push(a.trim());
    }
  }
  return Array.from(new Set(pool));
}

function makeMcqFromAnswer(correctRaw: string, pool: string[]): { options: { label: string; text: string }[]; correctIndex: number } {
  const numeric = parseNumericAnswer(correctRaw);
  const distractors = numeric !== null ? uniqueNumericDistractors(correctRaw, 3) : textDistractors(correctRaw, pool, 3);
  const options = [correctRaw.trim(), ...distractors].slice(0, 4).map((text, i) => ({
    label: String.fromCharCode(97 + i),
    text,
  }));
  // shuffle options deterministically-ish? no, prepareQuestion will handle shuffle; but we return in fixed order here
  return { options, correctIndex: 0 };
}

export function prepareQuestion(q: QuizQuestion, shuffleOptions: boolean, allQuestions: QuizQuestion[] = []): QuizQuestion {
  let base: QuizQuestion = q;

  // Convert input questions into multiple-choice selections
  if (q.type === 'fill_in') {
    const answer = q.answer ?? q.subQuestions?.[0]?.answer ?? '';
    if (answer) {
      const pool = collectTextAnswerPool(allQuestions.length ? allQuestions : [q]);
      const mcq = makeMcqFromAnswer(answer, pool);
      base = { ...q, type: 'mcq', options: mcq.options, correctIndex: mcq.correctIndex, answer };
    }
  } else if (q.type === 'numeric_group' && q.subQuestions) {
    const pool = collectTextAnswerPool(allQuestions.length ? allQuestions : [q]);
    const subQuestions = q.subQuestions.map((sq) => {
      if (sq.options && sq.options.length > 0) {
        return shuffleOptions ? { ...sq, options: shuffleArray(sq.options) } : sq;
      }
      const mcq = makeMcqFromAnswer(sq.answer, pool);
      const opts = mcq.options.map((o) => o.text);
      return { ...sq, options: shuffleOptions ? shuffleArray(opts) : opts };
    });
    base = { ...q, subQuestions };
  }

  if (base.type !== 'mcq' || !base.options || base.correctIndex === undefined) {
    return base;
  }

  const deduped = dedupeOptions(base.options, base.correctIndex);
  const baseOptions = deduped.options;
  const baseCorrect = deduped.correctIndex ?? base.correctIndex;

  if (!shuffleOptions) {
    return { ...base, options: baseOptions, correctIndex: baseCorrect };
  }

  const indexed = baseOptions.map((opt, idx) => ({
    opt,
    isCorrect: idx === baseCorrect,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIdx = shuffled.findIndex((item) => item.isCorrect);
  return {
    ...base,
    options: shuffled.map((item, i) => ({
      label: String.fromCharCode(97 + i),
      text: item.opt.text,
    })),
    correctIndex: newCorrectIdx,
  };
}
