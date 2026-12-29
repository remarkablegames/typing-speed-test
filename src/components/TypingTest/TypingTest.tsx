import { useEffect, useRef } from 'react';
import { DurationSelector } from 'src/components/DurationSelector';
import { StatsBar } from 'src/components/StatsBar';
import { TestResults } from 'src/components/TestResults';
import { WordStream } from 'src/components/WordStream';
import { useBestScores } from 'src/hooks/useBestScores';
import { useTypingTest } from 'src/hooks/useTypingTest';
import { useWavedash } from 'src/hooks/useWavedash';
import {
  type BestScoresStore,
  bestScoresStore,
} from 'src/services/bestScoresStore';
import type { FinishedRun } from 'src/types/typing';
import { beep, focus, success } from 'websfx';

export interface TypingTestProps {
  random?: () => number;
  store?: BestScoresStore;
}

export function TypingTest({
  random = Math.random,
  store = bestScoresStore,
}: TypingTestProps = {}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    state,
    stats,
    changeDuration,
    handleInputChange,
    handleKeyDown,
    reset,
  } = useTypingTest(random);
  const isRunning = state.status === 'running';
  const isFinished = state.status === 'finished';
  const finishedRun: FinishedRun | null =
    state.status === 'finished'
      ? {
          id: state.runId,
          duration: state.duration,
          wpm: stats.wpm,
        }
      : null;
  const { bestScores, isNewBest } = useBestScores(finishedRun, store);
  const bestScore = bestScores[state.duration];

  useWavedash({ finishedRun, stats, isNewBest });

  useEffect(() => {
    if (state.status === 'finished') {
      success();
    }
  }, [state.status]);

  return (
    <section aria-label="Typing test">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <DurationSelector
          duration={state.duration}
          disabled={isRunning}
          onChange={changeDuration}
        />

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/70 px-3 py-1.5 text-sm text-slate-600 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4 text-amber-500"
            >
              <path d="m10 2.8 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8l5-.7L10 2.8Z" />
            </svg>
            <span>Best</span>
            <span className="font-semibold text-slate-950 tabular-nums dark:text-white">
              {bestScore ?? '—'}
            </span>
            {bestScore !== undefined && <span>WPM</span>}
          </span>

          {!isFinished && (
            <button
              type="button"
              onMouseEnter={() => {
                focus();
              }}
              onClick={() => {
                beep();
                reset();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/70 px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm backdrop-blur transition-colors hover:border-slate-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 active:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-900 dark:focus-visible:outline-indigo-400 dark:active:bg-slate-800"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="M15.5 6.5A6.5 6.5 0 1 0 16.5 10M15.5 3v3.5H12" />
              </svg>
              Restart
            </button>
          )}
        </div>
      </div>

      {isFinished ? (
        <TestResults
          stats={stats}
          isNewBest={isNewBest}
          bestScore={bestScore}
          onRestart={reset}
        />
      ) : (
        <>
          <StatsBar stats={stats} />
          <WordStream
            key={state.runId}
            state={state}
            inputRef={inputRef}
            onInputChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />
        </>
      )}
    </section>
  );
}
