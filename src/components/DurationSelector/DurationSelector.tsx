import type { TestDuration } from 'src/types/typing';
import { DURATIONS } from 'src/utils/typing';
import { select } from 'websfx';

export interface DurationSelectorProps {
  duration: TestDuration;
  disabled: boolean;
  onChange: (duration: TestDuration) => void;
}

export function DurationSelector({
  duration,
  disabled,
  onChange,
}: DurationSelectorProps) {
  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 transition-opacity disabled:opacity-50"
    >
      <legend className="sr-only">Test duration</legend>
      <div className="inline-flex rounded-full border border-slate-200/80 bg-slate-200/60 p-1 dark:border-slate-700/80 dark:bg-slate-800/80">
        {DURATIONS.map((option) => (
          <label key={option} className="cursor-pointer select-none">
            <input
              type="radio"
              name="test-duration"
              value={option}
              checked={option === duration}
              onChange={() => {
                select();
                onChange(option);
              }}
              aria-label={`${String(option)} seconds`}
              className="peer sr-only"
            />
            <span className="block rounded-full px-3.5 py-1.5 text-sm font-medium text-slate-600 transition-colors peer-checked:bg-white peer-checked:text-slate-950 peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-slate-200 sm:px-4 dark:text-slate-400 dark:peer-checked:bg-slate-950 dark:peer-checked:text-white dark:peer-focus-visible:ring-offset-slate-800">
              {option}s
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
