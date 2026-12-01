// Best-score persistence. Pure logic over a minimal StorageLike interface so
// it works in the browser (localStorage), Node tests (fake), and plugins.

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const BEST_SCORE_KEY = 'cloudrunner.best';

export function loadBestScore(storage: StorageLike | null | undefined): number {
  if (!storage) return 0;
  try {
    const raw = storage.getItem(BEST_SCORE_KEY);
    const n = raw === null ? 0 : Number(raw);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(storage: StorageLike | null | undefined, score: number): number {
  const best = loadBestScore(storage);
  const next = Math.max(best, Math.floor(score));
  if (storage && next > best) {
    try { storage.setItem(BEST_SCORE_KEY, String(next)); } catch { /* ignore */ }
  }
  return next;
}
