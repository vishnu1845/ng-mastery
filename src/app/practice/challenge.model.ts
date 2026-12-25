import type { LazyDefault } from '@core/models/topic.model';
import type { ApiHandler } from './engine/fake-api';
import type { Check } from './engine/lab-page';

/**
 * build:   write it from a small starter
 * fix:     the starter has a real bug; find it
 * upgrade: old Angular code that must work the same in modern Angular
 */
export type ChallengeKind = 'build' | 'fix' | 'upgrade';
export type ChallengeLevel = 'easy' | 'medium' | 'hard';

export type ChallengeGroup =
  | 'components'
  | 'signals'
  | 'di'
  | 'rxjs'
  | 'http'
  | 'routing'
  | 'forms'
  | 'performance'
  | 'machine';

/** What the list, the lessons and the search need. The rest loads when a challenge opens. */
export interface ChallengeInfo {
  slug: string;
  title: string;
  /** One line for the list: what you make. */
  summary: string;
  group: ChallengeGroup;
  kind: ChallengeKind;
  level: ChallengeLevel;
  minutes: number;
  /** "topic/lesson" of the lessons it practises. The first one's interview question follows it. */
  lessons: string[];
  /** challenge.md: Task, Starter, Solution, Hints, Why it works. */
  content: LazyDefault<string>;
  checks: LazyDefault<ChallengeChecks>;
}

export interface ChallengeChecks {
  /** The names are the list of things the reader must do. */
  checks: Check[];
  api?: () => ApiHandler;
}

/** challenge.md, taken apart. */
export interface ChallengeContent {
  task: string;
  starter: string;
  solution: string;
  hints: string[];
  why: string;
}
