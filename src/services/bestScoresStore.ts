import { loadBestScores, saveBestScores } from 'src/services/bestScores';
import type { BestScores, FinishedRun } from 'src/types/typing';
import { updateBestScore } from 'src/utils/bestScores';

export interface BestScoresSnapshot {
  scores: BestScores;
  newBestRunId: number | null;
}

export interface BestScoresStore {
  getSnapshot: () => BestScoresSnapshot;
  subscribe: (listener: () => void) => () => void;
  record: (run: FinishedRun) => void;
}

export function createBestScoresStore(
  loadScores: () => BestScores,
  saveScores: (scores: BestScores) => void,
): BestScoresStore {
  let snapshot: BestScoresSnapshot | null = null;
  const listeners = new Set<() => void>();

  function getSnapshot(): BestScoresSnapshot {
    snapshot ??= { scores: loadScores(), newBestRunId: null };

    return snapshot;
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  function record(run: FinishedRun): void {
    const current = getSnapshot();
    const result = updateBestScore(current.scores, run.duration, run.wpm);

    if (!result.isNewBest) {
      return;
    }

    saveScores(result.scores);
    snapshot = {
      scores: result.scores,
      newBestRunId: run.id,
    };
    listeners.forEach((listener) => {
      listener();
    });
  }

  return { getSnapshot, subscribe, record };
}

export const bestScoresStore = createBestScoresStore(
  loadBestScores,
  saveBestScores,
);
