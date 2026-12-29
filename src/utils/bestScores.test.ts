import { updateBestScore } from 'src/utils/bestScores';

describe('updateBestScore', () => {
  it('records a new best score with rounding', () => {
    const result = updateBestScore({}, 30, 72.6);

    expect(result).toEqual({
      scores: { 30: 73 },
      isNewBest: true,
    });
  });

  it('keeps other durations intact', () => {
    const result = updateBestScore({ 15: 80, 60: 65 }, 30, 70);

    expect(result).toEqual({
      scores: { 15: 80, 30: 70, 60: 65 },
      isNewBest: true,
    });
  });

  it('does not replace an equal or higher score', () => {
    const scores = { 15: 80 };
    const equalResult = updateBestScore(scores, 15, 80.2);
    const lowerResult = updateBestScore(scores, 15, 62);

    expect(equalResult).toEqual({ scores, isNewBest: false });
    expect(equalResult.scores).toBe(scores);
    expect(lowerResult).toEqual({ scores, isNewBest: false });
  });

  it('ignores scores that round to zero or less', () => {
    const scores = { 15: 80 };

    expect(updateBestScore(scores, 30, 0)).toEqual({
      scores,
      isNewBest: false,
    });
    expect(updateBestScore(scores, 30, -10)).toEqual({
      scores,
      isNewBest: false,
    });
    expect(updateBestScore({}, 30, 0.3)).toEqual({
      scores: {},
      isNewBest: false,
    });
  });
});
