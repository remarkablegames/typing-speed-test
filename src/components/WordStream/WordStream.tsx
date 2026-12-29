import { useEffect, useId, useState } from 'react';
import type {
  CharacterState,
  IdleTypingState,
  RunningTypingState,
} from 'src/types/typing';
import { getWordCharacters } from 'src/utils/typing';
import { getCenteredScrollTop } from 'src/utils/wordStream';

export interface WordStreamProps {
  state: IdleTypingState | RunningTypingState;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onInputChange: (value: string) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
}

function getCharacterClassName(
  state: CharacterState,
  extra: boolean,
  committed: boolean,
): string {
  if (state === 'incorrect') {
    return extra
      ? 'text-rose-600 line-through decoration-rose-500 decoration-2 dark:text-rose-400'
      : 'text-rose-600 underline decoration-rose-500 decoration-2 underline-offset-4 dark:text-rose-400';
  }

  if (state === 'pending') {
    return 'text-slate-400 dark:text-slate-500';
  }

  if (committed) {
    return 'text-emerald-700 dark:text-emerald-300';
  }

  return 'text-slate-950 dark:text-slate-50';
}

function Caret({ atEnd = false }: { atEnd?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 h-[1.05em] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500 motion-safe:animate-pulse dark:bg-indigo-400 ${
        atEnd ? 'left-full' : 'left-0'
      }`}
    />
  );
}

function getWordEntries(words: readonly string[]) {
  return words.map((word, index) => ({
    key: `word-${String(index)}`,
    index,
    word,
  }));
}

export function WordStream({
  state,
  inputRef,
  onInputChange,
  onKeyDown,
}: WordStreamProps) {
  const inputId = useId();
  const instructionsId = `${inputId}-instructions`;
  const [isFocused, setIsFocused] = useState(false);
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [activeWordElement, setActiveWordElement] =
    useState<HTMLSpanElement | null>(null);

  const activeIndex = state.committedWords.length;
  const activeWord = state.words[activeIndex] ?? '';
  const isIdle = state.status === 'idle';

  useEffect(() => {
    if (viewport === null) {
      return;
    }

    if (activeWordElement === null) {
      return;
    }

    viewport.scrollTo({
      top: getCenteredScrollTop(
        viewport.clientHeight,
        activeWordElement.offsetTop,
        activeWordElement.offsetHeight,
      ),
    });
  }, [activeWordElement, viewport]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    onInputChange(event.target.value);
  }

  function handleFocus() {
    setIsFocused(true);
  }

  function handleBlur() {
    setIsFocused(false);
  }

  function preventDefault(event: React.SyntheticEvent<HTMLInputElement>) {
    event.preventDefault();
  }

  return (
    <div className="relative">
      <input
        id={inputId}
        ref={inputRef}
        type="text"
        value={state.currentInput}
        onChange={handleChange}
        onKeyDown={onKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onPaste={preventDefault}
        onDrop={preventDefault}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Type the words"
        aria-describedby={instructionsId}
        className="peer sr-only"
      />

      <p id={instructionsId} className="sr-only">
        Type each word as it appears, then press space to continue. Press
        backspace to correct mistakes.
      </p>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {`Current word: ${activeWord}`}
      </p>

      <label
        htmlFor={inputId}
        className="block cursor-text rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur transition-shadow peer-focus-visible:border-indigo-400 peer-focus-visible:ring-4 peer-focus-visible:ring-indigo-500/15 sm:p-8 dark:border-slate-800 dark:bg-slate-900/85 dark:shadow-black/20 dark:peer-focus-visible:border-indigo-500 dark:peer-focus-visible:ring-indigo-400/15"
      >
        <div
          ref={setViewport}
          aria-hidden="true"
          className="relative h-[8.25rem] overflow-hidden motion-safe:scroll-smooth sm:h-[9.75rem]"
        >
          <div className="flex flex-wrap content-start gap-x-[0.55em] font-mono font-medium tracking-tight">
            {getWordEntries(state.words).map(({ key, index, word }) => {
              const isCommitted = index < activeIndex;
              const isActive = index === activeIndex;
              const typed = isCommitted
                ? state.committedWords[index]
                : isActive
                  ? state.currentInput
                  : '';
              const characters = getWordCharacters(word, typed, isCommitted);

              return (
                <span
                  key={key}
                  ref={isActive ? setActiveWordElement : undefined}
                  className="relative inline-flex items-baseline text-2xl leading-[2.75rem] whitespace-nowrap sm:text-3xl sm:leading-[3.25rem]"
                >
                  {characters.map((character, characterIndex) => {
                    const showCaret =
                      isActive && characterIndex === typed.length;
                    const characterClassName = getCharacterClassName(
                      character.state,
                      character.extra,
                      isCommitted,
                    );

                    return (
                      <span
                        key={character.key}
                        data-state={character.state}
                        data-extra={character.extra ? 'true' : undefined}
                        className={
                          showCaret
                            ? `${characterClassName} relative`
                            : characterClassName
                        }
                      >
                        {showCaret && <Caret />}
                        {character.char}
                      </span>
                    );
                  })}
                  {isActive && typed.length === characters.length && (
                    <Caret atEnd />
                  )}
                </span>
              );
            })}
          </div>
        </div>

        <p
          aria-hidden="true"
          className="mt-5 grid border-t border-slate-100 pt-4 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400"
        >
          <span
            className={`col-start-1 row-start-1 ${isIdle ? '' : 'invisible'}`}
          >
            Start typing to begin. The timer starts with your first letter.
          </span>
          {!isIdle && (
            <span className="col-start-1 row-start-1">
              Space moves to the next word. Backspace fixes mistakes.
            </span>
          )}
        </p>
      </label>

      {!isFocused && (
        <label
          htmlFor={inputId}
          className="absolute inset-0 z-10 flex cursor-text items-center justify-center rounded-3xl bg-white/75 px-6 text-center text-base font-medium text-slate-600 backdrop-blur-sm dark:bg-slate-950/70 dark:text-slate-300"
        >
          <span>
            <span className="mb-2 block text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {isIdle ? 'Click here to start typing' : 'Click to keep typing'}
            </span>
            {isIdle
              ? 'Your timer will start with your first letter.'
              : 'Your timer is still running.'}
          </span>
        </label>
      )}
    </div>
  );
}
