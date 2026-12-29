import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/21-rxjs-flattening';
const LANES = `${FOLDER}/_shared/flatten-lanes.ts`;

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'why-flatten': {
    component: () => import('./why-flatten/why-flatten-demo'),
    notes: () => import('./why-flatten/notes.md'),
    exercises: () => import('./why-flatten/exercises.md'),
    factsTested: true,
  },
  'switch-map': {
    component: () => import('./switch-map/switch-map-demo'),
    notes: () => import('./switch-map/notes.md'),
    exercises: () => import('./switch-map/exercises.md'),
    factsTested: true,
    files: [LANES],
  },
  'merge-map': {
    component: () => import('./merge-map/merge-map-demo'),
    notes: () => import('./merge-map/notes.md'),
    exercises: () => import('./merge-map/exercises.md'),
    factsTested: true,
    files: [LANES],
  },
  'concat-map': {
    component: () => import('./concat-map/concat-map-demo'),
    notes: () => import('./concat-map/notes.md'),
    exercises: () => import('./concat-map/exercises.md'),
    factsTested: true,
    files: [LANES],
  },
  'exhaust-map': {
    component: () => import('./exhaust-map/exhaust-map-demo'),
    notes: () => import('./exhaust-map/notes.md'),
    exercises: () => import('./exhaust-map/exercises.md'),
    factsTested: true,
    files: [LANES],
  },
  compared: {
    component: () => import('./compared/compared-demo'),
    notes: () => import('./compared/notes.md'),
    exercises: () => import('./compared/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/_shared/request-tracker.ts`],
  },
  'dependent-calls': {
    component: () => import('./dependent-calls/dependent-calls-demo'),
    notes: () => import('./dependent-calls/notes.md'),
    exercises: () => import('./dependent-calls/exercises.md'),
    factsTested: true,
  },
} satisfies TopicContent;
