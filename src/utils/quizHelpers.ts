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

export function prepareQuestion(q: QuizQuestion, shuffleOptions: boolean): QuizQuestion {
  if (q.type !== 'mcq' || !q.options || q.correctIndex === undefined) {
    return q;
  }

  const deduped = dedupeOptions(q.options, q.correctIndex);
  const baseOptions = deduped.options;
  const baseCorrect = deduped.correctIndex ?? q.correctIndex;

  if (!shuffleOptions) {
    return { ...q, options: baseOptions, correctIndex: baseCorrect };
  }

  const indexed = baseOptions.map((opt, idx) => ({
    opt,
    isCorrect: idx === baseCorrect,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIdx = shuffled.findIndex((item) => item.isCorrect);
  return {
    ...q,
    options: shuffled.map((item, i) => ({
      label: String.fromCharCode(97 + i),
      text: item.opt.text,
    })),
    correctIndex: newCorrectIdx,
  };
}
