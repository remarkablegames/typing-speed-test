export type TestDuration = 15 | 30 | 60;

export type TestStatus = 'idle' | 'running' | 'finished';

export type CharacterState = 'pending' | 'correct' | 'incorrect';

export interface BaseTypingState {
  duration: TestDuration;
  runId: number;
  words: string[];
  committedWords: string[];
  currentInput: string;
  correctKeystrokes: number;
  totalKeystrokes: number;
}

export interface IdleTypingState extends BaseTypingState {
  status: 'idle';
  startedAt: null;
  finishedAt: null;
}

export interface RunningTypingState extends BaseTypingState {
  status: 'running';
  startedAt: number;
  finishedAt: null;
}

export interface FinishedTypingState extends BaseTypingState {
  status: 'finished';
  startedAt: number;
  finishedAt: number;
}

export type TypingState =
  IdleTypingState | RunningTypingState | FinishedTypingState;

export interface TypingStats {
  wpm: number;
  accuracy: number;
  correctCharacters: number;
  errors: number;
  elapsedMs: number;
  remainingMs: number;
}

export interface WordDisplayCharacter {
  key: string;
  char: string;
  state: CharacterState;
  extra: boolean;
}

export interface WordWindow {
  startIndex: number;
  words: string[];
}

export type BestScores = Partial<Record<TestDuration, number>>;

export interface BestScoreResult {
  scores: BestScores;
  isNewBest: boolean;
}

export interface FinishedRun {
  id: number;
  duration: TestDuration;
  wpm: number;
}
