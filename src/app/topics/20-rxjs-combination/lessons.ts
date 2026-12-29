import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/20-rxjs-combination';
const REQUESTS = `${FOLDER}/_shared/requests.ts`;

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'merge-vs-concat': {
    component: () => import('./merge-vs-concat/merge-vs-concat-demo'),
    notes: () => import('./merge-vs-concat/notes.md'),
    exercises: () => import('./merge-vs-concat/exercises.md'),
    factsTested: true,
  },
  'fork-join': {
    component: () => import('./fork-join/fork-join-demo'),
    notes: () => import('./fork-join/notes.md'),
    exercises: () => import('./fork-join/exercises.md'),
    factsTested: true,
    files: [REQUESTS],
  },
  'combine-latest': {
    component: () => import('./combine-latest/combine-latest-demo'),
    notes: () => import('./combine-latest/notes.md'),
    exercises: () => import('./combine-latest/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/combine-latest/products.ts`],
  },
  zip: {
    component: () => import('./zip/zip-demo'),
    notes: () => import('./zip/notes.md'),
    exercises: () => import('./zip/exercises.md'),
    factsTested: true,
  },
  'with-latest-from': {
    component: () => import('./with-latest-from/with-latest-from-demo'),
    notes: () => import('./with-latest-from/notes.md'),
    exercises: () => import('./with-latest-from/exercises.md'),
    factsTested: true,
  },
  race: {
    component: () => import('./race/race-demo'),
    notes: () => import('./race/notes.md'),
    exercises: () => import('./race/exercises.md'),
    factsTested: true,
    files: [REQUESTS],
  },
  compared: {
    component: () => import('./compared/compared-demo'),
    notes: () => import('./compared/notes.md'),
    exercises: () => import('./compared/exercises.md'),
    factsTested: true,
  },
} satisfies TopicContent;
