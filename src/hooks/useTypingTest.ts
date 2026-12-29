import { useEffect, useReducer, useState } from 'react';
import type { TestDuration, TypingState, TypingStats } from 'src/types/typing';
import { DEFAULT_DURATION, getTypingStats } from 'src/utils/typing';
import { createTypingState, typingReducer } from 'src/utils/typingReducer';

const TICK_INTERVAL_MS = 100;
const WHITESPACE_PATTERN = /\s/;

export interface UseTypingTestResult {
  state: TypingState;
  stats: TypingStats;
  changeDuration: (duration: TestDuration) => void;
  handleInputChange: (nextValue: string) => void;
  handleKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  reset: () => void;
}

function getCommonPrefixLength(first: string, second: string): number {
  const limit = Math.min(first.length, second.length);
  let length = 0;

  while (length < limit && first[length] === second[length]) {
    length += 1;
  }

  return length;
}

export function useTypingTest(random: () => number): UseTypingTestResult {
  const [state, dispatch] = useReducer(typingReducer, random, (getRandom) =>
    createTypingState(DEFAULT_DURATION, getRandom, 0),
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (state.status !== 'running') {
      return;
    }

    const intervalId = setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      dispatch({ type: 'tick', now: currentTime });
    }, TICK_INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
    };
  }, [state.status]);

  function changeDuration(duration: TestDuration) {
    dispatch({ type: 'reset', duration, random });
  }

  function reset() {
    dispatch({ type: 'reset', duration: state.duration, random });
  }

  function handleInputChange(nextValue: string) {
    const currentValue = state.currentInput;
    const commonPrefixLength = getCommonPrefixLength(currentValue, nextValue);
    const deletions = currentValue.length - commonPrefixLength;
    const additions = nextValue.slice(commonPrefixLength);
    const currentTime = Date.now();

    setNow(currentTime);

    for (let index = 0; index < deletions; index += 1) {
      dispatch({ type: 'backspace' });
    }

    for (const character of additions) {
      if (WHITESPACE_PATTERN.test(character)) {
        dispatch({ type: 'commitWord', random });
      } else {
        dispatch({
          type: 'typeCharacter',
          char: character,
          now: currentTime,
        });
      }
    }
  }

  function commitWord() {
    dispatch({ type: 'commitWord', random });
  }

  function backspace() {
    dispatch({ type: 'backspace' });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === ' ') {
      event.preventDefault();
      commitWord();
      return;
    }

    if (event.key === 'Backspace' && state.currentInput === '') {
      event.preventDefault();
      backspace();
    }
  }

  return {
    state,
    stats: getTypingStats(state, now),
    changeDuration,
    handleInputChange,
    handleKeyDown,
    reset,
  };
}
