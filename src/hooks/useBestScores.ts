import { useEffect, useSyncExternalStore } from 'react';
import type { BestScoresStore } from 'src/services/bestScoresStore';
import type { BestScores, FinishedRun } from 'src/types/typing';

export interface UseBestScoresResult {
  bestScores: BestScores;
  isNewBest: boolean;
}

export function useBestScores(
  finishedRun: FinishedRun | null,
  store: BestScoresStore,
): UseBestScoresResult {
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );

  useEffect(() => {
    if (finishedRun === null) {
      return;
    }

    store.record(finishedRun);
  }, [finishedRun, store]);

  return {
    bestScores: snapshot.scores,
    isNewBest:
      snapshot.newBestRunId !== null &&
      snapshot.newBestRunId === finishedRun?.id,
  };
}
