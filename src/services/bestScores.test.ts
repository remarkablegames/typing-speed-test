import {
  BEST_SCORES_STORAGE_KEY,
  loadBestScores,
  saveBestScores,
} from 'src/services/bestScores';

describe('best scores storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('loadBestScores', () => {
    it('returns an empty object when nothing is stored', () => {
      expect(loadBestScores()).toEqual({});
    });

    it('loads valid scores and ignores invalid entries', () => {
      window.localStorage.setItem(
        BEST_SCORES_STORAGE_KEY,
        JSON.stringify({
          15: 72.4,
          30: 0,
          60: 'fast',
          45: 99,
          nested: { value: 10 },
        }),
      );

      expect(loadBestScores()).toEqual({ 15: 72 });
    });

    it('ignores negative and non-finite scores', () => {
      window.localStorage.setItem(
        BEST_SCORES_STORAGE_KEY,
        '{"15":-5,"30":1e999,"60":42}',
      );

      expect(loadBestScores()).toEqual({ 60: 42 });
    });

    it.each(['null', '"text"', '42', 'true'])(
      'ignores non-object data: %s',
      (stored) => {
        window.localStorage.setItem(BEST_SCORES_STORAGE_KEY, stored);

        expect(loadBestScores()).toEqual({});
      },
    );

    it('returns no scores for an array', () => {
      window.localStorage.setItem(BEST_SCORES_STORAGE_KEY, '[1, 2, 3]');

      expect(loadBestScores()).toEqual({});
    });

    it('falls back to an empty object for malformed JSON', () => {
      window.localStorage.setItem(BEST_SCORES_STORAGE_KEY, '{oops');

      expect(loadBestScores()).toEqual({});
    });

    it('falls back to an empty object when storage throws', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage unavailable');
      });

      expect(loadBestScores()).toEqual({});
    });
  });

  describe('saveBestScores', () => {
    it('writes scores as JSON under the storage key', () => {
      saveBestScores({ 15: 70, 60: 65 });

      expect(window.localStorage.getItem(BEST_SCORES_STORAGE_KEY)).toBe(
        JSON.stringify({ 15: 70, 60: 65 }),
      );
    });

    it('ignores write failures', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Quota exceeded');
      });

      expect(() => {
        saveBestScores({ 30: 50 });
      }).not.toThrow();
    });
  });
});
