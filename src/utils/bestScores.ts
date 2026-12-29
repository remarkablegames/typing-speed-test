import type {
  BestScoreResult,
  BestScores,
  TestDuration,
} from 'src/types/typing';

export function updateBestScore(
  scores: BestScores,
  duration: TestDuration,
  wpm: number,
): BestScoreResult {
  const roundedWpm = Math.round(wpm);
  const previousBest = scores[duration];

  if (
    roundedWpm <= 0 ||
    (previousBest !== undefined && roundedWpm <= previousBest)
  ) {
    return { scores, isNewBest: false };
  }

  return {
    scores: {
      ...scores,
      [duration]: roundedWpm,
    },
    isNewBest: true,
  };
}
