import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/17-rxjs-basics';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'observable-anatomy': {
    component: () => import('./observable-anatomy/observable-anatomy-demo'),
    notes: () => import('./observable-anatomy/notes.md'),
    exercises: () => import('./observable-anatomy/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/observable-anatomy/order-status.ts`],
  },
  'creation-functions': {
    component: () => import('./creation-functions/creation-functions-demo'),
    notes: () => import('./creation-functions/notes.md'),
    exercises: () => import('./creation-functions/exercises.md'),
    factsTested: true,
  },
  'subscribe-unsubscribe': {
    component: () => import('./subscribe-unsubscribe/subscribe-unsubscribe-demo'),
    notes: () => import('./subscribe-unsubscribe/notes.md'),
    exercises: () => import('./subscribe-unsubscribe/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/subscribe-unsubscribe/price-feed.ts`],
  },
  pipe: {
    component: () => import('./pipe/pipe-demo'),
    notes: () => import('./pipe/notes.md'),
    exercises: () => import('./pipe/exercises.md'),
    factsTested: true,
  },
  'promise-vs-observable': {
    component: () => import('./promise-vs-observable/promise-vs-observable-demo'),
    notes: () => import('./promise-vs-observable/notes.md'),
    exercises: () => import('./promise-vs-observable/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/promise-vs-observable/experiments.ts`],
  },
  'observable-to-promise': {
    component: () => import('./observable-to-promise/observable-to-promise-demo'),
    notes: () => import('./observable-to-promise/notes.md'),
    exercises: () => import('./observable-to-promise/exercises.md'),
    factsTested: true,
  },
  'cold-vs-hot': {
    component: () => import('./cold-vs-hot/cold-vs-hot-demo'),
    notes: () => import('./cold-vs-hot/notes.md'),
    exercises: () => import('./cold-vs-hot/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/cold-vs-hot/streams.ts`],
  },
} satisfies TopicContent;
