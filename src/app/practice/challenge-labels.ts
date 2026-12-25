import type { ChallengeKind, ChallengeLevel } from './challenge.model';

export const KIND_LABELS: Record<ChallengeKind, string> = {
  build: 'Build it',
  fix: 'Fix the bug',
  upgrade: 'Modernise it',
};

export const LEVEL_LABELS: Record<ChallengeLevel, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};
