import { renderHook } from '@testing-library/react';
import { useBestScores } from 'src/hooks/useBestScores';
import { createBestScoresStore } from 'src/services/bestScoresStore';
import type { BestScores, FinishedRun } from 'src/types/typing';

function createStore(initialScores: BestScores = {}) {
  const saveScores = vi.fn();

  return {
    saveScores,
    store: createBestScoresStore(() => initialScores, saveScores),
  };
}

describe('useBestScores', () => {
  it('exposes loaded best scores without recording while idle', () => {
    const { store, saveScores } = createStore({ 30: 65 });
    const { result } = renderHook(() => useBestScores(null, store));

    expect(result.current.bestScores).toEqual({ 30: 65 });
    expect(result.current.isNewBest).toBe(false);
    expect(saveScores).not.toHaveBeenCalled();
  });

  it('records a finished run and flags a new personal best', () => {
    const { store, saveScores } = createStore({ 15: 70 });
    const finishedRun: FinishedRun = {
      id: 0,
      duration: 30,
      wpm: 82.6,
    };
    const { result, rerender } = renderHook(
      ({ run }: { run: FinishedRun | null }) => useBestScores(run, store),
      { initialProps: { run: null as FinishedRun | null } },
    );

    expect(result.current.bestScores).toEqual({ 15: 70 });

    rerender({ run: finishedRun });

    expect(saveScores).toHaveBeenCalledWith({ 15: 70, 30: 83 });
    expect(result.current.bestScores).toEqual({ 15: 70, 30: 83 });
    expect(result.current.isNewBest).toBe(true);
  });

  it('does not flag a later lower-scoring run as a new best', () => {
    const { store, saveScores } = createStore({ 30: 90 });
    const { result, rerender } = renderHook(
      ({ run }: { run: FinishedRun | null }) => useBestScores(run, store),
      { initialProps: { run: null as FinishedRun | null } },
    );

    rerender({ run: { id: 1, duration: 30, wpm: 75 } });

    expect(saveScores).not.toHaveBeenCalled();
    expect(result.current.bestScores).toEqual({ 30: 90 });
    expect(result.current.isNewBest).toBe(false);
  });

  it('stops flagging a best after the run is cleared', () => {
    const { store } = createStore();
    const { result, rerender } = renderHook(
      ({ run }: { run: FinishedRun | null }) => useBestScores(run, store),
      { initialProps: { run: null as FinishedRun | null } },
    );

    rerender({ run: { id: 4, duration: 15, wpm: 60 } });

    expect(result.current.isNewBest).toBe(true);

    rerender({ run: null });

    expect(result.current.bestScores).toEqual({ 15: 60 });
    expect(result.current.isNewBest).toBe(false);
  });
});
