import { render, screen, within } from '@testing-library/react';
import type { TypingStats } from 'src/types/typing';

import { StatsBar } from '.';

function createStats(overrides: Partial<TypingStats> = {}): TypingStats {
  return {
    wpm: 0,
    accuracy: 100,
    correctCharacters: 0,
    errors: 0,
    elapsedMs: 0,
    remainingMs: 30000,
    ...overrides,
  };
}

describe('StatsBar', () => {
  it('shows rounded time, wpm, and accuracy values', () => {
    render(
      <StatsBar
        stats={createStats({
          wpm: 62.6,
          accuracy: 97,
          remainingMs: 12600,
        })}
      />,
    );

    const region = screen.getByRole('region', {
      name: 'Live statistics',
    });

    expect(region).toBeVisible();
    expect(within(region).getByText('Time left')).toBeVisible();
    expect(within(region).getByText('63')).toBeVisible();
    expect(within(region).getByText('WPM')).toBeVisible();
    expect(within(region).getByText('97')).toBeVisible();
    expect(within(region).getByText('Accuracy')).toBeVisible();
    expect(region).toHaveTextContent('Time left13sWPM63Accuracy97%');
  });

  it('shows zero seconds when time has expired', () => {
    render(
      <StatsBar
        stats={createStats({
          remainingMs: 0,
          accuracy: 0,
        })}
      />,
    );

    const region = screen.getByRole('region', {
      name: 'Live statistics',
    });

    expect(region).toHaveTextContent('Time left0sWPM0Accuracy0%');
  });
});
