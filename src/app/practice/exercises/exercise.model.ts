import type { ApiHandler } from '../engine/fake-api';
import type { Check } from '../engine/lab-page';

/**
 * write:   fill in the missing part until the checks pass
 * fix:     the code has a real bug; find it
 * predict: read the code and pick what it does, then run it to see
 */
export type ExerciseKind = 'write' | 'fix' | 'predict';

export interface Answer {
  /** Plain text; `code` in backticks. */
  text: string;
  right: boolean;
}

/** One two-minute exercise at the end of a lesson: a part of the lesson's exercises.md. */
export interface Exercise {
  /** From the title: "The total never changes" → the-total-never-changes. Progress is kept by it. */
  slug: string;
  kind: ExerciseKind;
  title: string;
  /** Markdown, one to three sentences. */
  task: string;
  /** What the editor starts with. For predict: the code to read. */
  code: string;
  /** What the reader must do. For predict: the steps that prove the right answer. */
  checks: ExerciseCheck[];
  why: string;
  /** write and fix */
  solution?: string;
  hint?: string;
  /** predict */
  answers?: Answer[];
  /** Answers the app's /api requests. */
  api?: () => ApiHandler;
}

export interface ExerciseCheck extends Check {
  /** The compiler must stop with this code ("TS2322", "NG8002") instead of running the app. */
  compilerSays?: string;
}
