import type { BestScores } from 'src/types/typing';
import { DURATIONS } from 'src/utils/typing';

export const BEST_SCORES_STORAGE_KEY = 'org.remarkablegames.typing-speed-test';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function loadBestScores(): BestScores {
  try {
    const stored = window.localStorage.getItem(BEST_SCORES_STORAGE_KEY);

    if (stored === null) {
      return {};
    }

    const parsed: unknown = JSON.parse(stored);

    if (!isRecord(parsed)) {
      return {};
    }

    const scores: BestScores = {};

    for (const duration of DURATIONS) {
      const value = parsed[String(duration)];

      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        scores[duration] = Math.round(value);
      }
    }

    return scores;
  } catch {
    // Storage can be unavailable, so fall back to no saved scores.
    return {};
  }
}

export function saveBestScores(scores: BestScores): void {
  try {
    window.localStorage.setItem(
      BEST_SCORES_STORAGE_KEY,
      JSON.stringify(scores),
    );
  } catch {
    // Write failures should never interrupt the game.
  }
}
