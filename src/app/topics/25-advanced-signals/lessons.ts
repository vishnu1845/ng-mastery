import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/25-advanced-signals';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'linked-signal': {
    component: () => import('./linked-signal/linked-signal-demo'),
    notes: () => import('./linked-signal/notes.md'),
    exercises: () => import('./linked-signal/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/linked-signal/shipping.ts`],
  },
  untracked: {
    component: () => import('./untracked/untracked-demo'),
    notes: () => import('./untracked/notes.md'),
    exercises: () => import('./untracked/exercises.md'),
    factsTested: true,
  },
  equality: {
    component: () => import('./equality/equality-demo'),
    notes: () => import('./equality/notes.md'),
    exercises: () => import('./equality/exercises.md'),
    factsTested: true,
  },
  readonly: {
    component: () => import('./readonly/readonly-demo'),
    notes: () => import('./readonly/notes.md'),
    exercises: () => import('./readonly/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/readonly/cart-store.ts`],
  },
  'effect-cleanup': {
    component: () => import('./effect-cleanup/effect-cleanup-demo'),
    notes: () => import('./effect-cleanup/notes.md'),
    exercises: () => import('./effect-cleanup/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/effect-cleanup/ticker.ts`],
  },
  'which-one': {
    component: () => import('./which-one/which-one-demo'),
    notes: () => import('./which-one/notes.md'),
    exercises: () => import('./which-one/exercises.md'),
    factsTested: true,
  },
  debounced: {
    component: () => import('./debounced/debounced-demo'),
    notes: () => import('./debounced/notes.md'),
    factsTested: true,
  },
  mistakes: {
    component: () => import('./mistakes/mistakes-demo'),
    notes: () => import('./mistakes/notes.md'),
    factsTested: true,
  },
} satisfies TopicContent;
