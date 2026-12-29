import { useEffect, useId, useState } from 'react';
import type { TypingStats } from 'src/types/typing';
import { beep, focus } from 'websfx';

export interface TestResultsProps {
  stats: TypingStats;
  isNewBest: boolean;
  bestScore: number | undefined;
  onRestart: () => void;
}

export function TestResults({
  stats,
  isNewBest,
  bestScore,
  onRestart,
}: TestResultsProps) {
  const headingId = useId();
  const [heading, setHeading] = useState<HTMLHeadingElement | null>(null);
  const wpm = Math.round(stats.wpm);
  const seconds = Math.round(stats.elapsedMs / 1000);

  useEffect(() => {
    if (heading !== null) {
      heading.focus();
    }
  }, [heading]);

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-900/5 backdrop-blur sm:p-10 dark:border-slate-800 dark:bg-slate-900/85 dark:shadow-black/20"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-indigo-600 uppercase dark:text-indigo-400">
            Test complete
          </p>
          <h2
            id={headingId}
            ref={setHeading}
            tabIndex={-1}
            className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 outline-none sm:text-4xl dark:text-white"
          >
            Time's up!
          </h2>
        </div>

        {isNewBest && (
          <p
            role="status"
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900 dark:bg-amber-400/15 dark:text-amber-300"
          >
            <span aria-hidden="true">★</span>
            New personal best!
          </p>
        )}
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="col-span-2 rounded-2xl bg-indigo-50 px-5 py-6 dark:bg-indigo-500/10">
          <dt className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
            Words per minute
          </dt>
          <dd className="mt-1 text-5xl font-semibold tracking-tight text-indigo-700 tabular-nums sm:text-6xl dark:text-indigo-200">
            {wpm}
          </dd>
        </div>

        <div className="rounded-2xl bg-slate-50 px-4 py-5 dark:bg-slate-800/60">
          <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Accuracy
          </dt>
          <dd className="mt-1 text-3xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
            {stats.accuracy}%
          </dd>
        </div>

        <div className="rounded-2xl bg-slate-50 px-4 py-5 dark:bg-slate-800/60">
          <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Personal best
          </dt>
          <dd className="mt-1 text-3xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
            {bestScore !== undefined ? (
              <>
                {bestScore} <span className="text-xl">WPM</span>
              </>
            ) : (
              '—'
            )}
          </dd>
        </div>

        <div className="col-span-2 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6 sm:col-span-4 dark:border-slate-800">
          <div>
            <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Correct characters
            </dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
              {stats.correctCharacters}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Errors
            </dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
              {stats.errors}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Time
            </dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
              {seconds}s
            </dd>
          </div>
        </div>
      </dl>

      <button
        type="button"
        onMouseEnter={() => {
          focus();
        }}
        onClick={() => {
          beep();
          onRestart();
        }}
        className="mt-8 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 active:bg-indigo-700 sm:w-auto dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus-visible:outline-indigo-400"
      >
        Try again
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <path d="M4 10h12M11 5l5 5-5 5" />
        </svg>
      </button>
    </section>
  );
}
