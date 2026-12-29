import type { WavedashSDK } from '@wvdsh/sdk-js';
import {
  getWavedash,
  initWavedash,
  isAchievementUnlocked,
  unlockAchievement,
  uploadWpmScore,
} from 'src/services/wavedash';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function installWavedash(sdk: WavedashSDK | undefined): void {
  (window as unknown as { Wavedash?: WavedashSDK }).Wavedash = sdk;
}

beforeEach(() => {
  installWavedash(undefined);
});

afterEach(() => {
  installWavedash(undefined);
  vi.restoreAllMocks();
});

describe('getWavedash', () => {
  it('returns null when the Wavedash SDK is not available', () => {
    expect(getWavedash()).toBeNull();
  });

  it('returns the SDK when available', () => {
    const sdk = { init: vi.fn() } as unknown as WavedashSDK;
    installWavedash(sdk);

    expect(getWavedash()).toBe(sdk);
  });
});

describe('initWavedash', () => {
  it('returns false and does not call init when SDK is unavailable', () => {
    expect(initWavedash()).toBe(false);
  });

  it('calls init once and returns true when SDK is available', () => {
    const init = vi.fn();
    const sdk = { init } as unknown as WavedashSDK;
    installWavedash(sdk);

    expect(initWavedash()).toBe(true);
    expect(init).toHaveBeenCalledTimes(1);
  });
});

describe('isAchievementUnlocked', () => {
  it('returns false when SDK is unavailable', () => {
    expect(isAchievementUnlocked('first_try')).toBe(false);
  });

  it('returns the SDK result when available', () => {
    const getAchievement = vi.fn(() => true);
    const sdk = { getAchievement } as unknown as WavedashSDK;
    installWavedash(sdk);

    expect(isAchievementUnlocked('first_try')).toBe(true);
    expect(getAchievement).toHaveBeenCalledWith('first_try');
  });
});

describe('unlockAchievement', () => {
  it('is a no-op when SDK is unavailable', () => {
    expect(() => {
      unlockAchievement('first_try');
    }).not.toThrow();
  });

  it('calls setAchievement when available', () => {
    const setAchievement = vi.fn();
    const sdk = { setAchievement } as unknown as WavedashSDK;
    installWavedash(sdk);

    unlockAchievement('wpm_100');
    expect(setAchievement).toHaveBeenCalledWith('wpm_100');
  });
});

describe('uploadWpmScore', () => {
  it('resolves without error when SDK is unavailable', async () => {
    await expect(uploadWpmScore(100)).resolves.toBeUndefined();
  });

  it('gets or creates the wpm leaderboard and uploads the score', async () => {
    const getOrCreateLeaderboard = vi.fn().mockResolvedValue({
      success: true,
      data: { id: 'leaderboard_1' as unknown },
    });
    const uploadLeaderboardScore = vi.fn().mockResolvedValue({
      success: true,
      data: {} as unknown,
    });
    const sdk = {
      getOrCreateLeaderboard,
      uploadLeaderboardScore,
      LeaderboardSortOrder: { DESC: 1 },
      LeaderboardDisplayType: { NUMERIC: 0 },
    } as unknown as WavedashSDK;
    installWavedash(sdk);

    await uploadWpmScore(123);

    expect(getOrCreateLeaderboard).toHaveBeenCalledWith('wpm', 1, 0);
    expect(uploadLeaderboardScore).toHaveBeenCalledWith(
      'leaderboard_1',
      123,
      true,
    );
  });

  it('does not upload when leaderboard creation fails', async () => {
    const getOrCreateLeaderboard = vi.fn().mockResolvedValue({
      success: false,
      data: null,
      message: 'boom',
    });
    const uploadLeaderboardScore = vi.fn();
    const sdk = {
      getOrCreateLeaderboard,
      uploadLeaderboardScore,
      LeaderboardSortOrder: { DESC: 1 },
      LeaderboardDisplayType: { NUMERIC: 0 },
    } as unknown as WavedashSDK;
    installWavedash(sdk);

    await uploadWpmScore(123);

    expect(uploadLeaderboardScore).not.toHaveBeenCalled();
  });

  it('swallows upload errors and does not throw', async () => {
    const getOrCreateLeaderboard = vi.fn().mockResolvedValue({
      success: true,
      data: { id: 'leaderboard_1' as unknown },
    });
    const uploadLeaderboardScore = vi.fn().mockRejectedValue(new Error('boom'));
    const sdk = {
      getOrCreateLeaderboard,
      uploadLeaderboardScore,
      LeaderboardSortOrder: { DESC: 1 },
      LeaderboardDisplayType: { NUMERIC: 0 },
    } as unknown as WavedashSDK;
    installWavedash(sdk);

    await expect(uploadWpmScore(123)).resolves.toBeUndefined();
    expect(uploadLeaderboardScore).toHaveBeenCalledWith(
      'leaderboard_1',
      123,
      true,
    );
  });
});
