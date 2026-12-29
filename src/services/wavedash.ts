import type { LeaderboardId, WavedashSDK } from '@wvdsh/sdk-js';

interface WindowWithWavedash {
  Wavedash?: WavedashSDK;
}

export function getWavedash(): WavedashSDK | null {
  const sdk = (window as unknown as WindowWithWavedash).Wavedash;

  return sdk ?? null;
}

export function initWavedash(): boolean {
  const sdk = getWavedash();
  if (!sdk) {
    return false;
  }

  sdk.init();

  return true;
}

export function isAchievementUnlocked(identifier: string): boolean {
  const sdk = getWavedash();
  if (!sdk) {
    return false;
  }

  return sdk.getAchievement(identifier);
}

export function unlockAchievement(identifier: string): void {
  const sdk = getWavedash();
  if (!sdk) {
    return;
  }

  sdk.setAchievement(identifier);
}

async function getOrCreateWpmLeaderboard(
  sdk: WavedashSDK,
): Promise<LeaderboardId | null> {
  const response = await sdk.getOrCreateLeaderboard(
    'wpm',
    sdk.LeaderboardSortOrder.DESC,
    sdk.LeaderboardDisplayType.NUMERIC,
  );

  if (!response.success) {
    return null;
  }

  return response.data.id;
}

export async function uploadWpmScore(score: number): Promise<void> {
  const sdk = getWavedash();
  if (!sdk) {
    return;
  }

  const leaderboardId = await getOrCreateWpmLeaderboard(sdk);
  if (leaderboardId === null) {
    return;
  }

  try {
    await sdk.uploadLeaderboardScore(leaderboardId, score, true);
  } catch {
    // Leaderboard upload failures should never interrupt the game.
  }
}
