import type {
  IdleTypingState,
  TestDuration,
  TypingState,
} from 'src/types/typing';
import {
  ensureWordBuffer,
  generateWords,
  INITIAL_WORD_COUNT,
} from 'src/utils/wordStream';

export type TypingAction =
  | { type: 'typeCharacter'; char: string; now: number }
  | { type: 'commitWord'; random: () => number }
  | { type: 'backspace' }
  | { type: 'tick'; now: number }
  | { type: 'reset'; duration: TestDuration; random: () => number };

export function createTypingState(
  duration: TestDuration,
  random: () => number,
  runId: number,
): IdleTypingState {
  return {
    status: 'idle',
    duration,
    runId,
    words: generateWords(INITIAL_WORD_COUNT, undefined, random),
    committedWords: [],
    currentInput: '',
    correctKeystrokes: 0,
    totalKeystrokes: 0,
    startedAt: null,
    finishedAt: null,
  };
}

function isNextCharacterCorrect(state: TypingState, char: string): boolean {
  const activeWord = state.words[state.committedWords.length];
  const expectedCharacter = activeWord[state.currentInput.length];

  return expectedCharacter === char;
}

export function typingReducer(
  state: TypingState,
  action: TypingAction,
): TypingState {
  switch (action.type) {
    case 'typeCharacter': {
      if (state.status === 'finished') {
        return state;
      }

      const currentInput = state.currentInput + action.char;
      const totalKeystrokes = state.totalKeystrokes + 1;
      const correctKeystrokes =
        state.correctKeystrokes +
        (isNextCharacterCorrect(state, action.char) ? 1 : 0);

      if (state.status === 'idle') {
        return {
          ...state,
          status: 'running',
          startedAt: action.now,
          currentInput,
          correctKeystrokes,
          totalKeystrokes,
        };
      }

      return {
        ...state,
        currentInput,
        correctKeystrokes,
        totalKeystrokes,
      };
    }

    case 'commitWord': {
      if (state.status !== 'running' || state.currentInput === '') {
        return state;
      }

      const committedWords = [...state.committedWords, state.currentInput];

      return {
        ...state,
        words: ensureWordBuffer(
          state.words,
          committedWords.length,
          action.random,
        ),
        committedWords,
        currentInput: '',
      };
    }

    case 'backspace': {
      if (state.status === 'finished') {
        return state;
      }

      if (state.currentInput !== '') {
        return {
          ...state,
          currentInput: state.currentInput.slice(0, -1),
        };
      }

      if (state.committedWords.length === 0) {
        return state;
      }

      const committedWords = state.committedWords.slice(0, -1);
      const currentInput =
        state.committedWords[state.committedWords.length - 1];

      return {
        ...state,
        committedWords,
        currentInput,
      };
    }

    case 'tick': {
      if (state.status !== 'running') {
        return state;
      }

      const limitMs = state.duration * 1000;

      if (action.now - state.startedAt < limitMs) {
        return state;
      }

      return {
        ...state,
        status: 'finished',
        finishedAt: state.startedAt + limitMs,
      };
    }

    case 'reset': {
      return createTypingState(action.duration, action.random, state.runId + 1);
    }
  }
}
