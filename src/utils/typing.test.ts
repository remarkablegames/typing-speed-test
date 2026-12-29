import type {
  FinishedTypingState,
  IdleTypingState,
  RunningTypingState,
  WordDisplayCharacter,
} from 'src/types/typing';
import {
  calculateAccuracy,
  calculateWpm,
  DEFAULT_DURATION,
  DURATIONS,
  getCorrectCharacters,
  getCorrectLetters,
  getTypingStats,
  getWordCharacters,
} from 'src/utils/typing';

const targetCharacters = (target: string, typed: string) =>
  target.split('').map((char, index): WordDisplayCharacter => {
    const typedCharacter = typed.charAt(index);
    let state: WordDisplayCharacter['state'] = 'pending';

    if (typedCharacter !== '') {
      state = typedCharacter === char ? 'correct' : 'incorrect';
    }

    return {
      key: `target-${String(index)}`,
      char,
      state,
      extra: false,
    };
  });

describe('typing utilities', () => {
  it('exposes the supported durations', () => {
    expect(DURATIONS).toEqual([15, 30, 60]);
    expect(DEFAULT_DURATION).toBe(30);
  });

  describe('getCorrectLetters', () => {
    it('counts matching letters at the same position', () => {
      expect(getCorrectLetters('cat', 'cat')).toBe(3);
      expect(getCorrectLetters('cat', 'car')).toBe(2);
      expect(getCorrectLetters('cat', 'cot')).toBe(2);
      expect(getCorrectLetters('cat', 'xxt')).toBe(1);
      expect(getCorrectLetters('cat', 'xxx')).toBe(0);
    });

    it('only compares overlapping positions', () => {
      expect(getCorrectLetters('cat', 'catx')).toBe(3);
      expect(getCorrectLetters('cat', 'ca')).toBe(2);
      expect(getCorrectLetters('cat', '')).toBe(0);
      expect(getCorrectLetters('', 'cat')).toBe(0);
    });
  });

  describe('getCorrectCharacters', () => {
    it('counts a space after every exact committed word', () => {
      expect(
        getCorrectCharacters({
          words: ['the', 'cat', 'dog'],
          committedWords: ['the', 'cxr'],
          currentInput: 'do',
        }),
      ).toBe(7);
    });

    it('does not count a space after an incorrect or partial word', () => {
      expect(
        getCorrectCharacters({
          words: ['cat', 'dog'],
          committedWords: ['catx'],
          currentInput: '',
        }),
      ).toBe(3);
    });

    it('returns zero for an empty test', () => {
      expect(
        getCorrectCharacters({
          words: ['cat'],
          committedWords: [],
          currentInput: '',
        }),
      ).toBe(0);
    });
  });

  describe('calculateWpm', () => {
    it('uses five characters per word and elapsed minutes', () => {
      expect(calculateWpm(50, 60000)).toBe(10);
      expect(calculateWpm(25, 30000)).toBe(10);
      expect(calculateWpm(6, 10000)).toBeCloseTo(7.2);
    });

    it('returns zero without elapsed time', () => {
      expect(calculateWpm(50, 0)).toBe(0);
      expect(calculateWpm(50, -100)).toBe(0);
    });
  });

  describe('calculateAccuracy', () => {
    it('returns 100 percent before any keystrokes', () => {
      expect(calculateAccuracy(0, 0)).toBe(100);
    });

    it('rounds the percentage of correct keystrokes', () => {
      expect(calculateAccuracy(3, 3)).toBe(100);
      expect(calculateAccuracy(2, 3)).toBe(67);
      expect(calculateAccuracy(1, 3)).toBe(33);
      expect(calculateAccuracy(0, 4)).toBe(0);
    });
  });

  describe('getTypingStats', () => {
    const idleState: IdleTypingState = {
      status: 'idle',
      duration: 30,
      runId: 0,
      words: ['the', 'cat'],
      committedWords: [],
      currentInput: '',
      correctKeystrokes: 0,
      totalKeystrokes: 0,
      startedAt: null,
      finishedAt: null,
    };

    it('reports default statistics while idle', () => {
      expect(getTypingStats(idleState, 5000)).toEqual({
        wpm: 0,
        accuracy: 100,
        correctCharacters: 0,
        errors: 0,
        elapsedMs: 0,
        remainingMs: 30000,
      });
    });

    it('tracks elapsed time and accuracy while running', () => {
      const runningState: RunningTypingState = {
        ...idleState,
        status: 'running',
        committedWords: ['the'],
        currentInput: 'ca',
        correctKeystrokes: 4,
        totalKeystrokes: 5,
        startedAt: 1000,
        finishedAt: null,
      };

      const stats = getTypingStats(runningState, 11000);

      expect(stats.elapsedMs).toBe(10000);
      expect(stats.remainingMs).toBe(20000);
      expect(stats.correctCharacters).toBe(6);
      expect(stats.errors).toBe(1);
      expect(stats.accuracy).toBe(80);
      expect(stats.wpm).toBeCloseTo(7.2);
    });

    it('clamps running time to the selected duration', () => {
      const runningState: RunningTypingState = {
        ...idleState,
        status: 'running',
        startedAt: 1000,
        finishedAt: null,
      };

      expect(getTypingStats(runningState, 40000).elapsedMs).toBe(30000);
      expect(getTypingStats(runningState, 40000).remainingMs).toBe(0);
      expect(getTypingStats(runningState, 0).elapsedMs).toBe(0);
    });

    it('uses the recorded timestamps once finished', () => {
      const finishedState: FinishedTypingState = {
        ...idleState,
        status: 'finished',
        duration: 15,
        committedWords: ['the'],
        currentInput: 'cat',
        correctKeystrokes: 6,
        totalKeystrokes: 6,
        startedAt: 1000,
        finishedAt: 16000,
      };

      const stats = getTypingStats(finishedState, 99999);

      expect(stats.elapsedMs).toBe(15000);
      expect(stats.remainingMs).toBe(0);
      expect(stats.correctCharacters).toBe(7);
      expect(stats.errors).toBe(0);
      expect(stats.accuracy).toBe(100);
      expect(stats.wpm).toBeCloseTo(5.6);
    });
  });

  describe('getWordCharacters', () => {
    it('marks untyped characters in the active word as pending', () => {
      expect(getWordCharacters('cat', '', false)).toEqual(
        targetCharacters('cat', ''),
      );
    });

    it('marks correctly and incorrectly typed active characters', () => {
      expect(getWordCharacters('cat', 'ca', false)).toEqual(
        targetCharacters('cat', 'ca'),
      );
      expect(getWordCharacters('cat', 'cxt', false)).toEqual(
        targetCharacters('cat', 'cxt'),
      );
    });

    it('appends extra typed characters as incorrect extras', () => {
      const characters = getWordCharacters('cat', 'catz!', false);

      expect(characters.slice(0, 3)).toEqual(targetCharacters('cat', 'cat'));
      expect(characters.slice(3)).toEqual([
        { key: 'extra-3', char: 'z', state: 'incorrect', extra: true },
        { key: 'extra-4', char: '!', state: 'incorrect', extra: true },
      ]);
    });

    it('marks missing characters in committed words as incorrect', () => {
      expect(getWordCharacters('cat', 'ca', true)).toEqual([
        { key: 'target-0', char: 'c', state: 'correct', extra: false },
        { key: 'target-1', char: 'a', state: 'correct', extra: false },
        {
          key: 'target-2',
          char: 't',
          state: 'incorrect',
          extra: false,
        },
      ]);
    });

    it('keeps matching committed characters correct', () => {
      expect(getWordCharacters('cat', 'cat', true)).toEqual(
        targetCharacters('cat', 'cat'),
      );
    });
  });
});
