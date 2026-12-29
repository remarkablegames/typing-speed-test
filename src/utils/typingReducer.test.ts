import type {
  FinishedTypingState,
  RunningTypingState,
  TypingState,
} from 'src/types/typing';
import { createTypingState, typingReducer } from 'src/utils/typingReducer';
import { INITIAL_WORD_COUNT, MIN_BUFFER_WORDS } from 'src/utils/wordStream';

type RunningOverrides = Partial<
  Pick<
    RunningTypingState,
    | 'duration'
    | 'words'
    | 'committedWords'
    | 'currentInput'
    | 'correctKeystrokes'
    | 'totalKeystrokes'
    | 'startedAt'
  >
>;

function createRunningState(
  overrides: RunningOverrides = {},
): RunningTypingState {
  return {
    ...createTypingState(30, () => 0, 0),
    status: 'running',
    startedAt: 1000,
    words: ['cat', 'dog'],
    committedWords: [],
    currentInput: '',
    correctKeystrokes: 0,
    totalKeystrokes: 0,
    ...overrides,
  };
}

function createFinishedState(
  overrides: RunningOverrides = {},
): FinishedTypingState {
  return {
    ...createRunningState(overrides),
    status: 'finished',
    finishedAt: 31000,
  };
}

describe('createTypingState', () => {
  it('creates a fresh idle state', () => {
    const state = createTypingState(15, () => 0, 3);

    expect(state.status).toBe('idle');
    expect(state.duration).toBe(15);
    expect(state.runId).toBe(3);
    expect(state.words).toHaveLength(INITIAL_WORD_COUNT);
    expect(state.committedWords).toEqual([]);
    expect(state.currentInput).toBe('');
    expect(state.correctKeystrokes).toBe(0);
    expect(state.totalKeystrokes).toBe(0);
    expect(state.startedAt).toBeNull();
    expect(state.finishedAt).toBeNull();
  });
});

describe('typingReducer', () => {
  describe('typeCharacter', () => {
    it('starts the clock on the first character while idle', () => {
      const state = createTypingState(30, () => 0, 0);
      const next = typingReducer(state, {
        type: 'typeCharacter',
        char: state.words[0][0],
        now: 5000,
      });

      expect(next.status).toBe('running');
      expect(next.startedAt).toBe(5000);
      expect(next.finishedAt).toBeNull();
      expect(next.currentInput).toBe('a');
      expect(next.correctKeystrokes).toBe(1);
      expect(next.totalKeystrokes).toBe(1);
    });

    it('counts an incorrect first character without starting accuracy at zero', () => {
      const state = createTypingState(30, () => 0, 0);
      const next = typingReducer(state, {
        type: 'typeCharacter',
        char: 'z',
        now: 5000,
      });

      expect(next.status).toBe('running');
      expect(next.currentInput).toBe('z');
      expect(next.correctKeystrokes).toBe(0);
      expect(next.totalKeystrokes).toBe(1);
    });

    it('appends characters and preserves the start time while running', () => {
      const state = createRunningState({
        currentInput: 'ca',
        correctKeystrokes: 2,
        totalKeystrokes: 2,
      });

      const next = typingReducer(state, {
        type: 'typeCharacter',
        char: 't',
        now: 2000,
      });

      expect(next).toMatchObject({
        status: 'running',
        startedAt: 1000,
        currentInput: 'cat',
        correctKeystrokes: 3,
        totalKeystrokes: 3,
      });
    });

    it('counts a mismatched character as a keystroke error', () => {
      const state = createRunningState({
        currentInput: 'c',
        correctKeystrokes: 1,
        totalKeystrokes: 1,
      });

      const next = typingReducer(state, {
        type: 'typeCharacter',
        char: 'x',
        now: 2000,
      });

      expect(next.currentInput).toBe('cx');
      expect(next.correctKeystrokes).toBe(1);
      expect(next.totalKeystrokes).toBe(2);
    });

    it('counts characters beyond the target length as errors', () => {
      const state = createRunningState({
        currentInput: 'cat',
        correctKeystrokes: 3,
        totalKeystrokes: 3,
      });

      const next = typingReducer(state, {
        type: 'typeCharacter',
        char: 's',
        now: 2000,
      });

      expect(next.currentInput).toBe('cats');
      expect(next.correctKeystrokes).toBe(3);
      expect(next.totalKeystrokes).toBe(4);
    });

    it('ignores characters after the test has finished', () => {
      const state = createFinishedState();

      expect(
        typingReducer(state, {
          type: 'typeCharacter',
          char: 'c',
          now: 32000,
        }),
      ).toBe(state);
    });
  });

  describe('commitWord', () => {
    it('does nothing while idle', () => {
      const state = createTypingState(30, () => 0, 0);

      expect(
        typingReducer(state, { type: 'commitWord', random: () => 0 }),
      ).toBe(state);
    });

    it('does nothing when the current word is empty', () => {
      const state = createRunningState();

      expect(
        typingReducer(state, { type: 'commitWord', random: () => 0 }),
      ).toBe(state);
    });

    it('commits the current word and clears the input', () => {
      const state = createRunningState({
        currentInput: 'cat',
        correctKeystrokes: 3,
        totalKeystrokes: 3,
      });

      const next = typingReducer(state, {
        type: 'commitWord',
        random: () => 0,
      });

      expect(next.committedWords).toEqual(['cat']);
      expect(next.currentInput).toBe('');
      expect(next.words.slice(0, 2)).toEqual(['cat', 'dog']);
      expect(next.words.length).toBeGreaterThan(2);
      expect(next.correctKeystrokes).toBe(3);
      expect(next.totalKeystrokes).toBe(3);
    });

    it('keeps the existing words when plenty remain', () => {
      const words = Array.from({ length: MIN_BUFFER_WORDS + 5 }, () => 'cat');
      const state = createRunningState({
        words,
        currentInput: 'cat',
      });

      const next = typingReducer(state, {
        type: 'commitWord',
        random: () => 0,
      });

      expect(next.words).toEqual(words);
      expect(next.words).not.toBe(words);
    });

    it('appends more words when the remaining buffer gets low', () => {
      const words = Array.from({ length: MIN_BUFFER_WORDS }, () => 'cat');
      const state = createRunningState({
        words,
        committedWords: words.slice(0, MIN_BUFFER_WORDS - 1),
        currentInput: 'cat',
      });

      const next = typingReducer(state, {
        type: 'commitWord',
        random: () => 0,
      });

      expect(next.committedWords).toHaveLength(MIN_BUFFER_WORDS);
      expect(next.words.length).toBeGreaterThan(MIN_BUFFER_WORDS);
    });
  });

  describe('backspace', () => {
    it('deletes the last character of the current word', () => {
      const state = createRunningState({
        currentInput: 'ca',
        correctKeystrokes: 2,
        totalKeystrokes: 3,
      });

      const next = typingReducer(state, { type: 'backspace' });

      expect(next.currentInput).toBe('c');
      expect(next.correctKeystrokes).toBe(2);
      expect(next.totalKeystrokes).toBe(3);
    });

    it('restores the previous committed word when the input is empty', () => {
      const state = createRunningState({
        committedWords: ['cat', 'dog'],
        currentInput: '',
      });

      const next = typingReducer(state, { type: 'backspace' });

      expect(next.committedWords).toEqual(['cat']);
      expect(next.currentInput).toBe('dog');
      expect(next.status).toBe('running');
    });

    it('does nothing at the very beginning', () => {
      const state = createRunningState();

      expect(typingReducer(state, { type: 'backspace' })).toBe(state);
    });

    it('ignores backspace after the test has finished', () => {
      const state = createFinishedState({
        committedWords: ['cat'],
        currentInput: 'do',
      });

      expect(typingReducer(state, { type: 'backspace' })).toBe(state);
    });
  });

  describe('tick', () => {
    it('ignores ticks while idle or finished', () => {
      const idleState = createTypingState(30, () => 0, 0);
      const finishedState = createFinishedState();

      expect(typingReducer(idleState, { type: 'tick', now: 5000 })).toBe(
        idleState,
      );
      expect(typingReducer(finishedState, { type: 'tick', now: 5000 })).toBe(
        finishedState,
      );
    });

    it('keeps running before the time limit', () => {
      const state = createRunningState({ startedAt: 1000 });

      expect(typingReducer(state, { type: 'tick', now: 30999 })).toBe(state);
    });

    it('finishes exactly at the time limit', () => {
      const state = createRunningState({
        duration: 15,
        startedAt: 1000,
        currentInput: 'ca',
        totalKeystrokes: 2,
        correctKeystrokes: 2,
      });

      const next = typingReducer(state, {
        type: 'tick',
        now: 16050,
      });

      expect(next.status).toBe('finished');
      if (next.status === 'finished') {
        expect(next.finishedAt).toBe(16000);
        expect(next.startedAt).toBe(1000);
        expect(next.currentInput).toBe('ca');
      }
    });
  });

  describe('reset', () => {
    it('creates a fresh run with the requested duration', () => {
      const state: TypingState = createFinishedState({
        committedWords: ['cat'],
        currentInput: 'dog',
      });

      const next = typingReducer(state, {
        type: 'reset',
        duration: 60,
        random: () => 0,
      });

      expect(next).toMatchObject({
        status: 'idle',
        duration: 60,
        runId: 1,
        committedWords: [],
        currentInput: '',
        correctKeystrokes: 0,
        totalKeystrokes: 0,
        startedAt: null,
        finishedAt: null,
      });
      expect(next.words).toHaveLength(INITIAL_WORD_COUNT);
    });
  });
});
