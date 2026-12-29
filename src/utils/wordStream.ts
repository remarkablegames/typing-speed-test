import { WORDS } from 'src/data/words';
import type { WordWindow } from 'src/types/typing';

export const INITIAL_WORD_COUNT = 60;
export const MIN_BUFFER_WORDS = 30;
export const BUFFER_BATCH_SIZE = 20;
export const WORDS_BEFORE_ACTIVE = 20;
export const WORDS_AFTER_ACTIVE = 40;

export function generateWords(
  count: number,
  previousWord: string | undefined,
  random: () => number,
): string[] {
  const words: string[] = [];
  let previous = previousWord;

  for (let index = 0; index < count; index += 1) {
    const randomIndex = Math.floor(random() * WORDS.length);
    const wordIndex =
      WORDS[randomIndex] === previous
        ? (randomIndex + 1) % WORDS.length
        : randomIndex;
    const word = WORDS[wordIndex];

    words.push(word);
    previous = word;
  }

  return words;
}

export function ensureWordBuffer(
  words: readonly string[],
  activeIndex: number,
  random: () => number,
): string[] {
  if (words.length - activeIndex >= MIN_BUFFER_WORDS) {
    return [...words];
  }

  return [...words, ...generateWords(BUFFER_BATCH_SIZE, words.at(-1), random)];
}

export function getWordWindow(
  words: readonly string[],
  activeIndex: number,
): WordWindow {
  const startIndex = Math.max(0, activeIndex - WORDS_BEFORE_ACTIVE);

  return {
    startIndex,
    words: words.slice(startIndex, activeIndex + WORDS_AFTER_ACTIVE),
  };
}

export function getCenteredScrollTop(
  viewportHeight: number,
  wordTop: number,
  wordHeight: number,
): number {
  return Math.max(0, wordTop - (viewportHeight - wordHeight) / 2);
}
