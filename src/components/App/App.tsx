import { TypingTest } from 'src/components/TypingTest';

function KeyboardIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6"
    >
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10" />
    </svg>
  );
}

export function App() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-stone-50 text-slate-900 selection:bg-indigo-100 selection:text-indigo-950 dark:bg-slate-950 dark:text-slate-100 dark:selection:bg-indigo-500/30">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-indigo-200/40 blur-3xl dark:bg-indigo-500/10" />
        <div className="absolute right-0 bottom-0 h-72 w-72 translate-x-1/4 translate-y-1/4 rounded-full bg-amber-100/70 blur-3xl dark:bg-sky-500/5" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-8 flex items-center gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 dark:bg-indigo-500">
            <KeyboardIcon />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              Typing Speed Test
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Find your rhythm. See how fast your fingers can fly.
            </p>
          </div>
        </header>

        <TypingTest />

        <footer className="mt-8 text-center text-sm text-slate-500 dark:text-slate-500">
          15, 30, and 60 second tests. Personal bests stay in this browser.
        </footer>
      </div>
    </main>
  );
}
