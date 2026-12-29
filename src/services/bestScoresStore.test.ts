import { createBestScoresStore } from 'src/services/bestScoresStore';

describe('createBestScoresStore', () => {
  it('loads scores lazily and caches the snapshot', () => {
    const loadScores = vi.fn(() => ({ 30: 55 }));
    const store = createBestScoresStore(loadScores, vi.fn());

    expect(loadScores).not.toHaveBeenCalled();

    const firstSnapshot = store.getSnapshot();
    const secondSnapshot = store.getSnapshot();

    expect(loadScores).toHaveBeenCalledTimes(1);
    expect(firstSnapshot).toEqual({
      scores: { 30: 55 },
      newBestRunId: null,
    });
    expect(secondSnapshot).toBe(firstSnapshot);
  });

  it('records a new best, saves it, and notifies subscribers', () => {
    const loadScores = () => ({ 15: 60 });
    const saveScores = vi.fn();
    const store = createBestScoresStore(loadScores, saveScores);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.record({ id: 7, duration: 30, wpm: 72.4 });

    expect(saveScores).toHaveBeenCalledWith({ 15: 60, 30: 72 });
    expect(store.getSnapshot()).toEqual({
      scores: { 15: 60, 30: 72 },
      newBestRunId: 7,
    });
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
  });

  it('ignores scores that are not a new best', () => {
    const saveScores = vi.fn();
    const store = createBestScoresStore(() => ({ 30: 80 }), saveScores);
    const listener = vi.fn();
    store.subscribe(listener);

    const initialSnapshot = store.getSnapshot();
    store.record({ id: 1, duration: 30, wpm: 75 });
    store.record({ id: 2, duration: 30, wpm: 80 });

    expect(saveScores).not.toHaveBeenCalled();
    expect(store.getSnapshot()).toBe(initialSnapshot);
    expect(listener).not.toHaveBeenCalled();
  });

  it('stops notifying an unsubscribed listener', () => {
    const saveScores = vi.fn();
    const store = createBestScoresStore(() => ({}), saveScores);
    const removedListener = vi.fn();
    const activeListener = vi.fn();
    const unsubscribe = store.subscribe(removedListener);
    store.subscribe(activeListener);

    unsubscribe();
    store.record({ id: 1, duration: 60, wpm: 50 });
    store.record({ id: 2, duration: 60, wpm: 60 });

    expect(removedListener).not.toHaveBeenCalled();
    expect(activeListener).toHaveBeenCalledTimes(2);
    expect(store.getSnapshot().newBestRunId).toBe(2);
  });
});
