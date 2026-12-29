import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { scrollToMock } from 'src/setupTests';
import type { IdleTypingState, RunningTypingState } from 'src/types/typing';

import { WordStream } from '.';

const WORDS = ['the', 'cat', 'dog', 'fox'];

function createIdleState(
  overrides: Partial<IdleTypingState> = {},
): IdleTypingState {
  return {
    status: 'idle',
    duration: 30,
    runId: 0,
    words: WORDS,
    committedWords: [],
    currentInput: '',
    correctKeystrokes: 0,
    totalKeystrokes: 0,
    startedAt: null,
    finishedAt: null,
    ...overrides,
  };
}

function createRunningState(
  overrides: Partial<RunningTypingState> = {},
): RunningTypingState {
  return {
    status: 'running',
    duration: 30,
    runId: 0,
    words: WORDS,
    committedWords: [],
    currentInput: '',
    correctKeystrokes: 0,
    totalKeystrokes: 0,
    startedAt: 1000,
    finishedAt: null,
    ...overrides,
  };
}

function getCharacterElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>('[data-state]'));
}

describe('WordStream', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders idle words, caret, instructions, and focus overlay state', () => {
    const inputRef = createRef<HTMLInputElement>();
    const { container } = render(
      <WordStream
        state={createIdleState()}
        inputRef={inputRef}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    const input = screen.getByRole('textbox', {
      name: 'Type the words',
    });

    expect(input).toBeVisible();
    expect(input).toHaveFocus();
    expect(input).toHaveAccessibleDescription(/Type each word as it appears/);
    expect(input).toHaveValue('');
    expect(inputRef.current).toBe(input);
    expect(
      screen.getByText(
        'Start typing to begin. The timer starts with your first letter.',
      ),
    ).toBeVisible();
    expect(
      screen.queryByText('Click here to start typing'),
    ).not.toBeInTheDocument();

    const characters = getCharacterElements(container);
    expect(characters).toHaveLength(12);
    expect(
      characters.every(
        (character) =>
          character.dataset.state === 'pending' &&
          character.dataset.extra === undefined,
      ),
    ).toBe(true);
    expect(screen.getByText('Current word: the')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    expect(scrollToMock).toHaveBeenCalledWith({
      top: 0,
    });
  });

  it('styles committed, active, incorrect, extra, and upcoming characters', () => {
    const { container } = render(
      <WordStream
        state={createRunningState({
          committedWords: ['the', 'cax'],
          currentInput: 'dox!',
        })}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    const characters = getCharacterElements(container);

    expect(
      characters.map((character) => [
        character.textContent,
        character.dataset.state,
        character.dataset.extra ?? null,
      ]),
    ).toEqual([
      ['t', 'correct', null],
      ['h', 'correct', null],
      ['e', 'correct', null],
      ['c', 'correct', null],
      ['a', 'correct', null],
      ['t', 'incorrect', null],
      ['d', 'correct', null],
      ['o', 'correct', null],
      ['g', 'incorrect', null],
      ['!', 'incorrect', 'true'],
      ['f', 'pending', null],
      ['o', 'pending', null],
      ['x', 'pending', null],
    ]);

    expect(characters[0]).toHaveClass('text-emerald-700');
    expect(characters[5]).toHaveClass('underline');
    expect(characters[5]).not.toHaveClass('line-through');
    expect(characters[6]).toHaveClass('text-slate-950');
    expect(characters[7]).toHaveClass('text-slate-950');
    expect(characters[8]).toHaveClass('underline');
    expect(characters[9]).toHaveClass('line-through');
    expect(characters[10]).toHaveClass('text-slate-400');
    expect(screen.getByText('Current word: dog')).toBeVisible();
    expect(
      screen.getByText(
        'Space moves to the next word. Backspace fixes mistakes.',
      ),
    ).toBeVisible();
  });

  it('moves the caret after each typed letter', () => {
    const { container, rerender } = render(
      <WordStream
        state={createRunningState({
          words: ['cat', 'dog'],
          currentInput: 'c',
        })}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    const getCaret = () =>
      container.querySelector<HTMLElement>(
        'span[aria-hidden="true"].pointer-events-none',
      );

    const partialCharacters = getCharacterElements(container);

    expect(partialCharacters[1]).toHaveClass('relative');
    expect(partialCharacters[1]).toContainElement(getCaret());
    expect(partialCharacters[0]).not.toHaveClass('relative');
    expect(partialCharacters[2]).not.toHaveClass('relative');

    rerender(
      <WordStream
        state={createRunningState({
          words: ['cat', 'dog'],
          currentInput: 'ca',
        })}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    const nextCharacters = getCharacterElements(container);

    expect(nextCharacters[2]).toHaveClass('relative');
    expect(nextCharacters[2]).toContainElement(getCaret());
    expect(nextCharacters[1]).not.toHaveClass('relative');

    rerender(
      <WordStream
        state={createRunningState({
          words: ['cat', 'dog'],
          currentInput: 'cat',
        })}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    const completeCharacters = getCharacterElements(container);

    expect(
      completeCharacters.every(
        (character) => !character.classList.contains('relative'),
      ),
    ).toBe(true);
    expect(getCaret()).toHaveClass('left-full');
  });

  it('shows the click-to-focus overlay when idle and blurs', async () => {
    const user = userEvent.setup();
    const inputRef = createRef<HTMLInputElement>();
    render(
      <WordStream
        state={createIdleState()}
        inputRef={inputRef}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    const input = screen.getByRole('textbox', {
      name: 'Type the words',
    });

    act(() => {
      input.blur();
    });

    expect(input).not.toHaveFocus();
    expect(screen.getByText('Click here to start typing')).toBeVisible();
    expect(
      screen.getByText('Your timer will start with your first letter.'),
    ).toBeVisible();

    await user.click(screen.getByText('Click here to start typing'));

    expect(input).toHaveFocus();
    expect(
      screen.queryByText('Click here to start typing'),
    ).not.toBeInTheDocument();
  });

  it('shows the running overlay when focus leaves during a test', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <WordStream
        state={createIdleState()}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    rerender(
      <WordStream
        state={createRunningState({ currentInput: 't' })}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    const input = screen.getByRole('textbox', {
      name: 'Type the words',
    });

    act(() => {
      input.blur();
    });

    expect(screen.getByText('Click to keep typing')).toBeVisible();
    expect(screen.getByText('Your timer is still running.')).toBeVisible();

    await user.click(screen.getByText('Click to keep typing'));

    expect(input).toHaveFocus();
    expect(screen.queryByText('Click to keep typing')).not.toBeInTheDocument();
  });

  it('forwards input changes and key presses to its callbacks', () => {
    const onInputChange = vi.fn();
    const onKeyDown = vi.fn();
    const state = createIdleState();

    render(
      <WordStream
        state={state}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={onInputChange}
        onKeyDown={onKeyDown}
      />,
    );

    const input = screen.getByRole('textbox', {
      name: 'Type the words',
    });

    fireEvent.change(input, { target: { value: 'ca' } });
    expect(onInputChange).toHaveBeenCalledWith('ca');

    fireEvent.keyDown(input, { key: ' ' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onKeyDown.mock.calls[0][0]).toMatchObject({ key: ' ' });
  });

  it('blocks pasted and dropped text', () => {
    render(
      <WordStream
        state={createIdleState()}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    const input = screen.getByRole('textbox', {
      name: 'Type the words',
    });

    expect(
      fireEvent.paste(input, { clipboardData: { getData: () => 'cat' } }),
    ).toBe(false);
    expect(fireEvent.drop(input)).toBe(false);
  });

  it('centers the active word using measured layout values', () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(132);
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(104);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(44);

    render(
      <WordStream
        state={createRunningState({ committedWords: ['the'] })}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    expect(scrollToMock).toHaveBeenCalledWith({
      top: 60,
    });
  });

  it('scrolls again when the active word advances', () => {
    const inputRef = createRef<HTMLInputElement>();
    const { rerender } = render(
      <WordStream
        state={createRunningState({ committedWords: ['the'] })}
        inputRef={inputRef}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );
    const callsAfterMount = scrollToMock.mock.calls.length;

    rerender(
      <WordStream
        state={createRunningState({
          committedWords: ['the', 'cat'],
        })}
        inputRef={inputRef}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    expect(scrollToMock.mock.calls.length).toBeGreaterThan(callsAfterMount);
    expect(screen.getByText('Current word: dog')).toBeVisible();
  });

  it('keeps earlier words mounted as the test progresses', () => {
    const words = Array.from({ length: 30 }, () => 'the');
    const committedWords = Array.from({ length: 25 }, () => 'the');
    const { container } = render(
      <WordStream
        state={createRunningState({ words, committedWords })}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    expect(getCharacterElements(container)).toHaveLength(90);
    expect(screen.getByText('Current word: the')).toBeVisible();
  });

  it('handles an empty word list safely', () => {
    render(
      <WordStream
        state={createIdleState({ words: [] })}
        inputRef={createRef<HTMLInputElement>()}
        onInputChange={vi.fn()}
        onKeyDown={vi.fn()}
      />,
    );

    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent(
      'Current word:',
    );
    expect(getCharacterElements(document.body)).toHaveLength(0);
    expect(scrollToMock).not.toHaveBeenCalled();
  });
});
