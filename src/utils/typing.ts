import type {
  TestDuration,
  TypingState,
  TypingStats,
  WordDisplayCharacter,
} from 'src/types/typing';

export const DURATIONS: readonly TestDuration[] = [15, 30, 60];

export const DEFAULT_DURATION: TestDuration = 30;

export function getCorrectLetters(target: string, typed: string): number {
  const length = Math.min(target.length, typed.length);
  let correct = 0;

  for (let index = 0; index < length; index += 1) {
    if (typed[index] === target[index]) {
      correct += 1;
    }
  }

  return correct;
}

export function getCorrectCharacters(
  state: Pick<TypingState, 'words' | 'committedWords' | 'currentInput'>,
): number {
  let correct = 0;

  state.committedWords.forEach((typed, index) => {
    const target = state.words[index];

    if (typed === target) {
      correct += target.length + 1;
    } else {
      correct += getCorrectLetters(target, typed);
    }
  });

  const activeWord = state.words[state.committedWords.length];
  correct += getCorrectLetters(activeWord, state.currentInput);

  return correct;
}

export function calculateWpm(
  correctCharacters: number,
  elapsedMs: number,
): number {
  if (elapsedMs <= 0) {
    return 0;
  }

  return correctCharacters / 5 / (elapsedMs / 60000);
}

export function calculateAccuracy(
  correctKeystrokes: number,
  totalKeystrokes: number,
): number {
  if (totalKeystrokes === 0) {
    return 100;
  }

  return Math.round((correctKeystrokes / totalKeystrokes) * 100);
}

export function getTypingStats(state: TypingState, now: number): TypingStats {
  const correctCharacters = getCorrectCharacters(state);
  const limitMs = state.duration * 1000;
  let elapsedMs: number;

  switch (state.status) {
    case 'idle': {
      elapsedMs = 0;
      break;
    }
    case 'running': {
      elapsedMs = Math.min(Math.max(now - state.startedAt, 0), limitMs);
      break;
    }
    case 'finished': {
      elapsedMs = state.finishedAt - state.startedAt;
      break;
    }
  }

  return {
    wpm: calculateWpm(correctCharacters, elapsedMs),
    accuracy: calculateAccuracy(state.correctKeystrokes, state.totalKeystrokes),
    correctCharacters,
    errors: state.totalKeystrokes - state.correctKeystrokes,
    elapsedMs,
    remainingMs: limitMs - elapsedMs,
  };
}

export function getWordCharacters(
  target: string,
  typed: string,
  committed: boolean,
): WordDisplayCharacter[] {
  const characters: WordDisplayCharacter[] = [];

  for (let index = 0; index < target.length; index += 1) {
    const typedCharacter = typed.charAt(index);
    let charState: WordDisplayCharacter['state'];

    if (typedCharacter === '') {
      charState = committed ? 'incorrect' : 'pending';
    } else {
      charState = typedCharacter === target[index] ? 'correct' : 'incorrect';
    }

    characters.push({
      key: `target-${String(index)}`,
      char: target[index],
      state: charState,
      extra: false,
    });
  }

  for (let index = target.length; index < typed.length; index += 1) {
    characters.push({
      key: `extra-${String(index)}`,
      char: typed[index],
      state: 'incorrect',
      extra: true,
    });
  }

  return characters;
}
