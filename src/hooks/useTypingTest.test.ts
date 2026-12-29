import { act, renderHook } from '@testing-library/react';
import type { KeyboardEvent } from 'react';
import { useTypingTest } from 'src/hooks/useTypingTest';

function createKeyboardEvent(key: string) {
  const preventDefault = vi.fn();

  return {
    event: {
      key,
      preventDefault,
    } as unknown as KeyboardEvent<HTMLInputElement>,
    preventDefault,
  };
}

function getActiveWord(words: readonly string[], committed: number): string {
  return words[committed];
}

describe('useTypingTest', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts idle with generated words and the default duration', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));

    expect(result.current.state.status).toBe('idle');
    expect(result.current.state.duration).toBe(30);
    expect(result.current.state.words).toHaveLength(60);
    expect(result.current.stats).toMatchObject({
      wpm: 0,
      accuracy: 100,
      correctCharacters: 0,
      errors: 0,
      elapsedMs: 0,
      remainingMs: 30000,
    });
  });

  it('starts timing on the first typed character', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));
    const firstLetter = result.current.state.words[0][0];

    act(() => {
      result.current.handleInputChange(firstLetter);
    });

    expect(result.current.state.status).toBe('running');
    expect(result.current.state.currentInput).toBe(firstLetter);
    expect(result.current.state.startedAt).toBe(Date.now());
    expect(result.current.stats.elapsedMs).toBe(0);
  });

  it('updates elapsed time and finishes when the countdown expires', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));
    const firstLetter = result.current.state.words[0][0];

    act(() => {
      result.current.handleInputChange(firstLetter);
    });

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(result.current.state.status).toBe('running');
    expect(result.current.stats.elapsedMs).toBe(10000);
    expect(result.current.stats.remainingMs).toBe(20000);

    act(() => {
      vi.advanceTimersByTime(20000);
    });

    expect(result.current.state.status).toBe('finished');
    expect(result.current.stats.elapsedMs).toBe(30000);
    expect(result.current.stats.remainingMs).toBe(0);
  });

  it('does not start the timer from whitespace or backspace', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));

    act(() => {
      result.current.handleInputChange(' ');
      result.current.handleKeyDown(createKeyboardEvent('Backspace').event);
    });

    expect(result.current.state.status).toBe('idle');
    expect(result.current.stats.elapsedMs).toBe(0);
  });

  it('commits words on space, supports corrections, and tracks accuracy', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));
    const firstWord = getActiveWord(result.current.state.words, 0);
    const secondWord = getActiveWord(result.current.state.words, 1);

    act(() => {
      result.current.handleKeyDown(createKeyboardEvent('x').event);
    });

    expect(result.current.state.status).toBe('idle');

    act(() => {
      result.current.handleInputChange(firstWord.slice(0, -1));
    });

    act(() => {
      result.current.handleInputChange(`${firstWord.slice(0, -1)}x`);
    });

    expect(result.current.state.correctKeystrokes).toBe(firstWord.length - 1);
    expect(result.current.state.totalKeystrokes).toBe(firstWord.length);

    act(() => {
      result.current.handleInputChange(firstWord.slice(0, -1));
    });

    act(() => {
      const { event, preventDefault } = createKeyboardEvent(' ');
      result.current.handleKeyDown(event);
      expect(preventDefault).toHaveBeenCalled();
    });

    expect(result.current.state.committedWords).toEqual([
      firstWord.slice(0, -1),
    ]);
    expect(result.current.state.currentInput).toBe('');

    act(() => {
      const { event, preventDefault } = createKeyboardEvent('Backspace');
      result.current.handleKeyDown(event);
      expect(preventDefault).toHaveBeenCalled();
    });

    expect(result.current.state.committedWords).toEqual([]);
    expect(result.current.state.currentInput).toBe(firstWord.slice(0, -1));

    act(() => {
      result.current.handleInputChange(firstWord);
    });

    act(() => {
      result.current.handleKeyDown(createKeyboardEvent(' ').event);
    });

    expect(result.current.state.committedWords).toEqual([firstWord]);
    expect(result.current.state.currentInput).toBe('');
    expect(result.current.state.correctKeystrokes).toBe(firstWord.length);
    expect(result.current.state.totalKeystrokes).toBe(firstWord.length + 1);

    act(() => {
      result.current.handleInputChange(secondWord);
    });

    expect(result.current.state.currentInput).toBe(secondWord);
    expect(result.current.state.correctKeystrokes).toBe(
      firstWord.length + secondWord.length,
    );
    expect(result.current.state.totalKeystrokes).toBe(
      firstWord.length + secondWord.length + 1,
    );
    expect(result.current.stats.correctCharacters).toBe(
      firstWord.length + 1 + secondWord.length,
    );
    expect(result.current.stats.accuracy).toBeLessThan(100);
  });

  it('lets native backspace handle deleting non-empty input', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));
    const firstWord = getActiveWord(result.current.state.words, 0);

    act(() => {
      result.current.handleInputChange(firstWord);
    });

    const { event, preventDefault } = createKeyboardEvent('Backspace');

    act(() => {
      result.current.handleKeyDown(event);
    });

    expect(preventDefault).not.toHaveBeenCalled();
    expect(result.current.state.currentInput).toBe(firstWord);

    act(() => {
      result.current.handleInputChange(firstWord.slice(0, -1));
    });

    expect(result.current.state.currentInput).toBe(firstWord.slice(0, -1));
  });

  it('handles whitespace inserted through input changes', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));
    const firstWord = getActiveWord(result.current.state.words, 0);

    act(() => {
      result.current.handleInputChange(`${firstWord} `);
    });

    expect(result.current.state.committedWords).toEqual([firstWord]);
    expect(result.current.state.currentInput).toBe('');
  });

  it('replaces selected input using deletions and additions', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));
    const firstWord = getActiveWord(result.current.state.words, 0);

    act(() => {
      result.current.handleInputChange(firstWord.slice(0, 2));
    });

    act(() => {
      result.current.handleInputChange('zz');
    });

    expect(result.current.state.currentInput).toBe('zz');
    expect(result.current.state.totalKeystrokes).toBe(4);
    expect(result.current.state.correctKeystrokes).toBe(2);
  });

  it('resets the test with a new run id and preserves the duration', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));
    const firstLetter = result.current.state.words[0][0];

    act(() => {
      result.current.handleInputChange(firstLetter);
    });

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.state).toMatchObject({
      status: 'idle',
      duration: 30,
      runId: 1,
      committedWords: [],
      currentInput: '',
      correctKeystrokes: 0,
      totalKeystrokes: 0,
    });
    expect(result.current.stats.elapsedMs).toBe(0);

    act(() => {
      vi.advanceTimersByTime(30000);
    });

    expect(result.current.state.status).toBe('idle');
  });

  it('changes duration and resets the test', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));
    const firstLetter = result.current.state.words[0][0];

    act(() => {
      result.current.handleInputChange(firstLetter);
    });

    act(() => {
      result.current.changeDuration(15);
    });

    expect(result.current.state).toMatchObject({
      status: 'idle',
      duration: 15,
      runId: 1,
    });
    expect(result.current.stats.remainingMs).toBe(15000);
  });

  it('cleans up the timer when unmounted', () => {
    const clearIntervalSpy = vi.spyOn(window, 'clearInterval');
    const { result, unmount } = renderHook(() => useTypingTest(() => 0));
    const firstLetter = result.current.state.words[0][0];

    act(() => {
      result.current.handleInputChange(firstLetter);
    });

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
  });

  it('ignores completion after finishing and cleans up the interval', () => {
    const { result } = renderHook(() => useTypingTest(() => 0));
    const firstLetter = result.current.state.words[0][0];

    act(() => {
      result.current.handleInputChange(firstLetter);
    });

    act(() => {
      vi.advanceTimersByTime(30000);
    });

    expect(result.current.state.status).toBe('finished');

    const finishedState = result.current.state;

    act(() => {
      result.current.handleInputChange('zzz');
      result.current.handleKeyDown(createKeyboardEvent(' ').event);
      vi.advanceTimersByTime(5000);
    });

    expect(result.current.state).toBe(finishedState);
  });
});
