import type { TypingStats } from 'src/types/typing';

export interface StatsBarProps {
  stats: TypingStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  const timeLeft = Math.ceil(stats.remainingMs / 1000);
  const wpm = Math.round(stats.wpm);

  return (
    <section aria-label="Live statistics" className="mb-5">
      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200/70 shadow-sm dark:border-slate-800 dark:bg-slate-800">
        <div className="bg-white/90 px-2 py-3 text-center sm:px-6 sm:py-4 dark:bg-slate-900/90">
          <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Time left
          </dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-3xl dark:text-white">
            {timeLeft}
            <span className="ml-0.5 text-base font-medium text-slate-500 sm:text-lg dark:text-slate-400">
              s
            </span>
          </dd>
        </div>

        <div className="bg-white/90 px-2 py-3 text-center sm:px-6 sm:py-4 dark:bg-slate-900/90">
          <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
            WPM
          </dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-3xl dark:text-white">
            {wpm}
          </dd>
        </div>

        <div className="bg-white/90 px-2 py-3 text-center sm:px-6 sm:py-4 dark:bg-slate-900/90">
          <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Accuracy
          </dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-3xl dark:text-white">
            {stats.accuracy}
            <span className="ml-0.5 text-base font-medium text-slate-500 sm:text-lg dark:text-slate-400">
              %
            </span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
