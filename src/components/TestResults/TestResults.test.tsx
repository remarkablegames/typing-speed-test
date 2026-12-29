import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { TypingStats } from 'src/types/typing';

import { TestResults } from '.';

function createStats(overrides: Partial<TypingStats> = {}): TypingStats {
  return {
    wpm: 82.6,
    accuracy: 97,
    correctCharacters: 146,
    errors: 4,
    elapsedMs: 30000,
    remainingMs: 0,
    ...overrides,
  };
}

function getValueFor(label: string): HTMLElement {
  const term = screen.getByText(label);
  const value = term.nextElementSibling;

  if (!(value instanceof HTMLElement)) {
    throw new Error(`No value element found for ${label}`);
  }

  return value;
}

describe('TestResults', () => {
  it('shows the final statistics and focuses the heading', () => {
    render(
      <TestResults
        stats={createStats()}
        isNewBest={false}
        bestScore={83}
        onRestart={vi.fn()}
      />,
    );

    const heading = screen.getByRole('heading', {
      name: "Time's up!",
    });

    expect(heading).toBeVisible();
    expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(getValueFor('Words per minute')).toHaveTextContent('83');
    expect(getValueFor('Accuracy')).toHaveTextContent('97%');
    expect(getValueFor('Personal best')).toHaveTextContent('83 WPM');
    expect(getValueFor('Correct characters')).toHaveTextContent('146');
    expect(getValueFor('Errors')).toHaveTextContent('4');
    expect(getValueFor('Time')).toHaveTextContent('30s');
  });

  it('celebrates a new personal best', () => {
    render(
      <TestResults
        stats={createStats({ elapsedMs: 15000 })}
        isNewBest
        bestScore={90}
        onRestart={vi.fn()}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('New personal best!');
    expect(getValueFor('Personal best')).toHaveTextContent('90 WPM');
    expect(getValueFor('Time')).toHaveTextContent('15s');
  });

  it('shows a placeholder when there is no personal best yet', () => {
    render(
      <TestResults
        stats={createStats({ wpm: 0, accuracy: 0 })}
        isNewBest={false}
        bestScore={undefined}
        onRestart={vi.fn()}
      />,
    );

    expect(getValueFor('Words per minute')).toHaveTextContent('0');
    expect(getValueFor('Personal best')).toHaveTextContent('—');
  });

  it('calls onRestart when Try again is clicked', async () => {
    const user = userEvent.setup();
    const onRestart = vi.fn();

    render(
      <TestResults
        stats={createStats()}
        isNewBest={false}
        bestScore={83}
        onRestart={onRestart}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRestart).toHaveBeenCalledTimes(1);
  });
});
