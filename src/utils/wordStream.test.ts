import { WORDS } from 'src/data/words';
import {
  BUFFER_BATCH_SIZE,
  ensureWordBuffer,
  generateWords,
  getCenteredScrollTop,
  INITIAL_WORD_COUNT,
  MIN_BUFFER_WORDS,
} from 'src/utils/wordStream';

describe('word stream utilities', () => {
  it('provides a clean bank of lowercase words', () => {
    expect(WORDS.length).toBeGreaterThan(200);
    expect(new Set(WORDS).size).toBe(WORDS.length);

    for (const word of WORDS) {
      expect(word).toMatch(/^[a-z]+$/);
    }
  });

  describe('generateWords', () => {
    it('returns the requested number of words', () => {
      const words = generateWords(INITIAL_WORD_COUNT, undefined, () => 0);

      expect(words).toHaveLength(INITIAL_WORD_COUNT);
    });

    it('returns an empty list for a zero count', () => {
      expect(generateWords(0, undefined, () => 0)).toEqual([]);
    });

    it('never repeats the previous word consecutively', () => {
      const words = generateWords(4, undefined, () => 0);

      expect(words).toEqual([WORDS[0], WORDS[1], WORDS[0], WORDS[1]]);
    });

    it('avoids the supplied previous word at the start', () => {
      const words = generateWords(2, WORDS[0], () => 0);

      expect(words).toEqual([WORDS[1], WORDS[0]]);
    });

    it('wraps to the first word when the previous word is last', () => {
      const lastIndex = WORDS.length - 1;
      const words = generateWords(
        1,
        WORDS[lastIndex],
        () => lastIndex / WORDS.length,
      );

      expect(words).toEqual([WORDS[0]]);
    });
  });

  describe('ensureWordBuffer', () => {
    it('copies the existing words when enough remain', () => {
      const words = generateWords(MIN_BUFFER_WORDS, undefined, () => 0);
      const result = ensureWordBuffer(words, 0, () => 0);

      expect(result).toEqual(words);
      expect(result).not.toBe(words);
    });

    it('appends a batch when fewer than the minimum remain', () => {
      const words = generateWords(MIN_BUFFER_WORDS, undefined, () => 0);
      const result = ensureWordBuffer(words, 1, () => 0);

      expect(result).toHaveLength(MIN_BUFFER_WORDS + BUFFER_BATCH_SIZE);
      expect(result.slice(0, words.length)).toEqual(words);
    });

    it('does not repeat the final existing word in the new batch', () => {
      const words = [WORDS[0]];
      const result = ensureWordBuffer(words, 0, () => 0);

      expect(result[0]).toBe(WORDS[0]);
      expect(result[1]).toBe(WORDS[1]);
    });
  });

  describe('getCenteredScrollTop', () => {
    it('centers the active word vertically in the viewport', () => {
      expect(getCenteredScrollTop(156, 104, 52)).toBe(52);
      expect(getCenteredScrollTop(132, 88, 44)).toBe(44);
    });

    it('never scrolls above the first line', () => {
      expect(getCenteredScrollTop(132, 0, 44)).toBe(0);
      expect(getCenteredScrollTop(132, 44, 44)).toBe(0);
    });
  });
});
