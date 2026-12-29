import { useEffect, useRef, useState } from 'react';
import achievements from 'src/services/achievements.json';
import {
  initWavedash,
  isAchievementUnlocked,
  unlockAchievement,
  uploadWpmScore,
} from 'src/services/wavedash';
import type { FinishedRun, TypingStats } from 'src/types/typing';

export interface UseWavedashResult {
  isAvailable: boolean;
}

export function useWavedash({
  finishedRun,
  stats,
  isNewBest,
}: {
  finishedRun: FinishedRun | null;
  stats: TypingStats;
  isNewBest: boolean;
}): UseWavedashResult {
  const [isAvailable] = useState(() => initWavedash());
  const hasSetBestRef = useRef(false);
  const lastRunIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isAvailable || finishedRun === null) {
      return;
    }

    if (finishedRun.id === lastRunIdRef.current) {
      return;
    }

    lastRunIdRef.current = finishedRun.id;

    const wpm = Math.round(stats.wpm);

    for (const achievement of achievements.achievements) {
      const requirement = achievement.stat_requirement;

      if (!requirement) {
        continue;
      }

      let met = false;

      if (requirement.stat === 'WPM') {
        met = wpm >= requirement.threshold;
      }

      if (requirement.stat === 'ACCURACY') {
        met = stats.accuracy >= requirement.threshold;
      }

      if (met && !isAchievementUnlocked(achievement.identifier)) {
        unlockAchievement(achievement.identifier);
      }
    }

    if (stats.errors === 0 && !isAchievementUnlocked('no_mistakes')) {
      unlockAchievement('no_mistakes');
    }

    if (isNewBest && !hasSetBestRef.current) {
      hasSetBestRef.current = true;

      if (!isAchievementUnlocked('first_try')) {
        unlockAchievement('first_try');
      }
    }

    void uploadWpmScore(wpm);
  }, [isAvailable, finishedRun, stats, isNewBest]);

  return { isAvailable };
}
