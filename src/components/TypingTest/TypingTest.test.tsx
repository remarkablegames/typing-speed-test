import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createBestScoresStore } from 'src/services/bestScoresStore';
import type { BestScores } from 'src/types/typing';
import { beep, focus, success } from 'websfx';

import { TypingTest } from '.';

vi.mock('websfx');

function setup(options: { initialScores?: BestScores } = {}) {
  const saveScores = vi.fn();
  const store = createBestScoresStore(
    () => options.initialScores ?? {},
    saveScores,
  );
  const view = render(<TypingTest random={() => 0} store={store} />);

  return { saveScores, store, ...view };
}

function getTextbox(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('textbox', {
    name: 'Type the words',
  });
}

function getStatValue(region: HTMLElement, label: string): HTMLElement {
  const term = within(region).getByText(label);
  const value = term.nextElementSibling;

  if (!(value instanceof HTMLElement)) {
    throw new Error(`No stat value found for ${label}`);
  }

  return value;
}

function typeText(input: HTMLInputElement, text: string) {
  for (const character of text) {
    if (character === ' ') {
      fireEvent.keyDown(input, { key: ' ' });
    } else {
      fireEvent.change(input, {
        target: { value: input.value + character },
      });
    }
  }
}

function pressBackspace(input: HTMLInputElement) {
  if (input.value === '') {
    fireEvent.keyDown(input, { key: 'Backspace' });
  } else {
    fireEvent.change(input, {
      target: { value: input.value.slice(0, -1) },
    });
  }
}

function finishAfter(durationMs: number) {
  act(() => {
    vi.advanceTimersByTime(durationMs);
  });
}

describe('TypingTest', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('starts idle, locks duration selection, and shows live stats', () => {
    setup();
    const stats = screen.getByRole('region', {
      name: 'Live statistics',
    });

    expect(screen.getByText('Best').parentElement).toHaveTextContent('Best—');
    expect(getStatValue(stats, 'Time left')).toHaveTextContent('30s');
    expect(getStatValue(stats, 'WPM')).toHaveTextContent('0');
    expect(getStatValue(stats, 'Accuracy')).toHaveTextContent('100%');
    expect(screen.getByRole('radio', { name: '30 seconds' })).toBeEnabled();

    const input = getTextbox();

    typeText(input, 'a');

    expect(screen.getByRole('radio', { name: '15 seconds' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: '30 seconds' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: '60 seconds' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Restart' })).toBeEnabled();
    expect(
      screen.getByText(
        'Space moves to the next word. Backspace fixes mistakes.',
      ),
    ).toBeVisible();
  });

  it('completes a run, saves a personal best, and starts a fresh test', () => {
    const { saveScores, store } = setup();
    const input = getTextbox();

    typeText(input, 'about above');

    expect(screen.getByText('Current word: above')).toBeVisible();

    finishAfter(29900);

    expect(screen.getByRole('textbox')).toBeVisible();

    finishAfter(100);

    const heading = screen.getByRole('heading', {
      name: "Time's up!",
    });

    expect(heading).toBeVisible();
    expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus();
    expect(success).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Restart' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('New personal best!');
    expect(saveScores).toHaveBeenCalledWith({ 30: 4 });
    expect(store.getSnapshot()).toEqual({
      scores: { 30: 4 },
      newBestRunId: 0,
    });

    const results = screen.getByRole('region', {
      name: "Time's up!",
    });

    expect(
      within(results).getByText('Words per minute').parentElement,
    ).toHaveTextContent('4');
    expect(
      within(results).getByText('Accuracy').parentElement,
    ).toHaveTextContent('100%');
    expect(
      within(results).getByText('Personal best').parentElement,
    ).toHaveTextContent('4 WPM');
    expect(
      within(results).getByText('Correct characters').parentElement,
    ).toHaveTextContent('11');
    expect(within(results).getByText('Errors').parentElement).toHaveTextContent(
      '0',
    );
    expect(within(results).getByText('Time').parentElement).toHaveTextContent(
      '30s',
    );
    expect(screen.getByText('Best').parentElement).toHaveTextContent(
      'Best4WPM',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    const freshInput = getTextbox();
    const freshStats = screen.getByRole('region', {
      name: 'Live statistics',
    });

    expect(freshInput).toHaveFocus();
    expect(getStatValue(freshStats, 'Time left')).toHaveTextContent('30s');
    expect(getStatValue(freshStats, 'WPM')).toHaveTextContent('0');
    expect(screen.getByText('Best').parentElement).toHaveTextContent(
      'Best4WPM',
    );
    expect(
      screen.queryByRole('heading', { name: "Time's up!" }),
    ).not.toBeInTheDocument();
  });

  it('tracks mistakes and corrections across words', () => {
    const { saveScores } = setup();
    const input = getTextbox();

    typeText(input, 'abx');
    pressBackspace(input);
    typeText(input, 'out');

    const stats = screen.getByRole('region', {
      name: 'Live statistics',
    });

    expect(getStatValue(stats, 'Accuracy')).toHaveTextContent('83%');
    expect(input).toHaveValue('about');

    typeText(input, ' ');

    expect(screen.getByText('Current word: above')).toBeVisible();
    expect(input).toHaveValue('');

    pressBackspace(input);

    expect(input).toHaveValue('about');
    expect(screen.getByText('Current word: about')).toBeVisible();

    typeText(input, ' above');
    pressBackspace(input);
    pressBackspace(input);

    expect(input).toHaveValue('abo');

    typeText(input, 've');

    expect(getStatValue(stats, 'Accuracy')).toHaveTextContent('92%');

    finishAfter(30000);

    expect(screen.getByRole('status')).toBeVisible();
    expect(saveScores).toHaveBeenCalledWith({ 30: 4 });

    const results = screen.getByRole('region', {
      name: "Time's up!",
    });

    expect(
      within(results).getByText('Accuracy').parentElement,
    ).toHaveTextContent('92%');
    expect(
      within(results).getByText('Correct characters').parentElement,
    ).toHaveTextContent('11');
    expect(within(results).getByText('Errors').parentElement).toHaveTextContent(
      '1',
    );
  });

  it('switches duration, resets the test, and uses the score for that duration', () => {
    setup({ initialScores: { 15: 70 } });

    expect(screen.getByText('Best').parentElement).toHaveTextContent('Best—');

    fireEvent.click(screen.getByRole('radio', { name: '15 seconds' }));

    const stats = screen.getByRole('region', {
      name: 'Live statistics',
    });

    expect(screen.getByRole('radio', { name: '15 seconds' })).toBeChecked();
    expect(getStatValue(stats, 'Time left')).toHaveTextContent('15s');
    expect(screen.getByText('Best').parentElement).toHaveTextContent(
      'Best70WPM',
    );
    expect(getTextbox()).toHaveFocus();
  });

  it('keeps an existing higher best score and handles zero wpm safely', () => {
    const { saveScores } = setup({
      initialScores: { 15: 100 },
    });

    fireEvent.click(screen.getByRole('radio', { name: '15 seconds' }));

    typeText(getTextbox(), 'a');
    finishAfter(15000);

    expect(saveScores).not.toHaveBeenCalled();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    let results = screen.getByRole('region', {
      name: "Time's up!",
    });

    expect(
      within(results).getByText('Words per minute').parentElement,
    ).toHaveTextContent('1');
    expect(
      within(results).getByText('Personal best').parentElement,
    ).toHaveTextContent('100 WPM');
    expect(screen.getByText('Best').parentElement).toHaveTextContent(
      'Best100WPM',
    );

    act(() => {
      vi.setSystemTime(new Date('2026-01-01T00:01:00.000Z'));
    });
    fireEvent.click(screen.getByRole('radio', { name: '60 seconds' }));

    typeText(getTextbox(), 'z');
    finishAfter(60000);

    expect(saveScores).not.toHaveBeenCalled();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    results = screen.getByRole('region', {
      name: "Time's up!",
    });

    expect(
      within(results).getByText('Words per minute').parentElement,
    ).toHaveTextContent('0');
    expect(
      within(results).getByText('Personal best').parentElement,
    ).toHaveTextContent('—');
  });

  it('restarts with a new word stream and clears current progress', () => {
    setup();

    typeText(getTextbox(), 'abx');
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
    expect(beep).toHaveBeenCalledTimes(1);

    const restartedInput = getTextbox();
    const stats = screen.getByRole('region', {
      name: 'Live statistics',
    });

    expect(restartedInput).toHaveFocus();
    expect(restartedInput).toHaveValue('');
    expect(getStatValue(stats, 'Accuracy')).toHaveTextContent('100%');
    expect(getStatValue(stats, 'Time left')).toHaveTextContent('30s');
    expect(
      screen.getByText(
        'Start typing to begin. The timer starts with your first letter.',
      ),
    ).toBeVisible();
  });

  it('plays a hover sound when hovering the Restart button', () => {
    setup();

    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Restart' }));
    expect(focus).toHaveBeenCalledTimes(1);
  });
});
