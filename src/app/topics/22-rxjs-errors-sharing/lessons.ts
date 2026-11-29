import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/22-rxjs-errors-sharing';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'catch-error': {
    component: () => import('./catch-error/catch-error-demo'),
    notes: () => import('./catch-error/notes.md'),
    factsTested: true,
  },
  retry: {
    component: () => import('./retry/retry-demo'),
    notes: () => import('./retry/notes.md'),
    factsTested: true,
  },
  finalize: {
    component: () => import('./finalize/finalize-demo'),
    notes: () => import('./finalize/notes.md'),
    factsTested: true,
  },
  'share-replay': {
    component: () => import('./share-replay/share-replay-demo'),
    notes: () => import('./share-replay/notes.md'),
    factsTested: true,
  },
  'unsubscribe-patterns': {
    component: () => import('./unsubscribe-patterns/unsubscribe-patterns-demo'),
    notes: () => import('./unsubscribe-patterns/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/unsubscribe-patterns/patterns.ts`],
  },
  polling: {
    component: () => import('./polling/polling-demo'),
    notes: () => import('./polling/notes.md'),
    factsTested: true,
  },
} satisfies TopicContent;
