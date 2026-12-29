import { renderHook, waitFor } from '@testing-library/react';
import { useWavedash } from 'src/hooks/useWavedash';
import * as wavedash from 'src/services/wavedash';
import type { FinishedRun, TypingStats } from 'src/types/typing';

vi.mock('src/services/wavedash', () => ({
  initWavedash: vi.fn(() => true),
  isAchievementUnlocked: vi.fn(() => false),
  unlockAchievement: vi.fn(),
  uploadWpmScore: vi.fn(),
}));

const initWavedashMock = vi.mocked(wavedash.initWavedash);
const isAchievementUnlockedMock = vi.mocked(wavedash.isAchievementUnlocked);
const unlockAchievementMock = vi.mocked(wavedash.unlockAchievement);
const uploadWpmScoreMock = vi.mocked(wavedash.uploadWpmScore);

const baseStats: TypingStats = {
  wpm: 120,
  accuracy: 98,
  correctCharacters: 300,
  errors: 0,
  elapsedMs: 30000,
  remainingMs: 0,
};

function renderWavedashHook(
  overrides: Partial<{
    finishedRun: FinishedRun | null;
    stats: TypingStats;
    isNewBest: boolean;
  }> = {},
) {
  return renderHook(
    ({
      finishedRun,
      stats,
      isNewBest,
    }: {
      finishedRun: FinishedRun | null;
      stats: TypingStats;
      isNewBest: boolean;
    }) => useWavedash({ finishedRun, stats, isNewBest }),
    {
      initialProps: {
        finishedRun: null,
        stats: baseStats,
        isNewBest: false,
        ...overrides,
      },
    },
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  initWavedashMock.mockReturnValue(true);
  isAchievementUnlockedMock.mockReturnValue(false);
});

describe('useWavedash', () => {
  it('reports unavailable when the SDK is not available', () => {
    initWavedashMock.mockReturnValue(false);

    const { result } = renderWavedashHook();

    expect(result.current.isAvailable).toBe(false);
  });

  it('reports available when the SDK is available', async () => {
    const { result } = renderWavedashHook();

    await waitFor(() => {
      expect(result.current.isAvailable).toBe(true);
    });
    expect(initWavedashMock).toHaveBeenCalled();
  });

  it('does nothing when there is no finished run', () => {
    const { result } = renderWavedashHook({ finishedRun: null });

    expect(result.current.isAvailable).toBe(true);
    expect(unlockAchievementMock).not.toHaveBeenCalled();
    expect(uploadWpmScoreMock).not.toHaveBeenCalled();
  });

  it('unlocks stat-based achievements when thresholds are met', () => {
    const finishedRun: FinishedRun = { id: 1, duration: 30, wpm: 120 };

    renderWavedashHook({
      finishedRun,
      stats: { ...baseStats, wpm: 120, accuracy: 98 },
    });

    expect(unlockAchievementMock).toHaveBeenCalledWith('wpm_100');
    expect(unlockAchievementMock).toHaveBeenCalledWith('accuracy_95');
  });

  it('does not unlock achievements below their thresholds', () => {
    const finishedRun: FinishedRun = { id: 1, duration: 30, wpm: 20 };

    renderWavedashHook({
      finishedRun,
      stats: { ...baseStats, wpm: 20, accuracy: 80, errors: 1 },
    });

    expect(unlockAchievementMock).not.toHaveBeenCalledWith('wpm_100');
    expect(unlockAchievementMock).not.toHaveBeenCalledWith('accuracy_95');
    expect(unlockAchievementMock).not.toHaveBeenCalled();
  });

  it('unlocks no_mistakes when there are no errors', () => {
    const finishedRun: FinishedRun = { id: 1, duration: 30, wpm: 60 };

    renderWavedashHook({
      finishedRun,
      stats: { ...baseStats, wpm: 60, accuracy: 100, errors: 0 },
    });

    expect(unlockAchievementMock).toHaveBeenCalledWith('no_mistakes');
  });

  it('does not unlock no_mistakes when there are errors', () => {
    const finishedRun: FinishedRun = { id: 1, duration: 30, wpm: 60 };

    renderWavedashHook({
      finishedRun,
      stats: { ...baseStats, wpm: 60, accuracy: 90, errors: 5 },
    });

    expect(unlockAchievementMock).not.toHaveBeenCalledWith('no_mistakes');
  });

  it('unlocks first_try on the first new best only', () => {
    const firstRun: FinishedRun = { id: 1, duration: 30, wpm: 60 };
    const secondRun: FinishedRun = { id: 2, duration: 30, wpm: 80 };

    const { rerender } = renderWavedashHook({
      finishedRun: firstRun,
      isNewBest: true,
    });

    const firstTryCallsBefore = unlockAchievementMock.mock.calls.filter(
      ([id]) => id === 'first_try',
    ).length;
    expect(firstTryCallsBefore).toBe(1);

    rerender({ finishedRun: secondRun, stats: baseStats, isNewBest: true });

    const firstTryCallsAfter = unlockAchievementMock.mock.calls.filter(
      ([id]) => id === 'first_try',
    ).length;
    expect(firstTryCallsAfter).toBe(1);
  });

  it('does not re-unlock achievements that are already unlocked', () => {
    isAchievementUnlockedMock.mockReturnValue(true);

    const finishedRun: FinishedRun = { id: 1, duration: 30, wpm: 120 };

    renderWavedashHook({
      finishedRun,
      stats: { ...baseStats, wpm: 120, accuracy: 98 },
      isNewBest: true,
    });

    expect(unlockAchievementMock).not.toHaveBeenCalled();
  });

  it('uploads the WPM score to the leaderboard', () => {
    const finishedRun: FinishedRun = { id: 1, duration: 30, wpm: 123.7 };

    renderWavedashHook({ finishedRun, stats: { ...baseStats, wpm: 123.7 } });

    expect(uploadWpmScoreMock).toHaveBeenCalledWith(124);
  });

  it('does not reprocess the same finished run', () => {
    const finishedRun: FinishedRun = { id: 1, duration: 30, wpm: 60 };
    const { rerender } = renderWavedashHook({ finishedRun });

    const uploadCallsBefore = uploadWpmScoreMock.mock.calls.length;

    rerender({
      finishedRun: { ...finishedRun },
      stats: baseStats,
      isNewBest: false,
    });

    expect(uploadWpmScoreMock.mock.calls.length).toBe(uploadCallsBefore);
  });
});
