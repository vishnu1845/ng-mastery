import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/26-signals-rxjs-interop';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'to-signal': {
    component: () => import('./to-signal/to-signal-demo'),
    notes: () => import('./to-signal/notes.md'),
    exercises: () => import('./to-signal/exercises.md'),
    factsTested: true,
  },
  'to-observable': {
    component: () => import('./to-observable/to-observable-demo'),
    notes: () => import('./to-observable/notes.md'),
    exercises: () => import('./to-observable/exercises.md'),
    factsTested: true,
  },
  'output-interop': {
    component: () => import('./output-interop/output-interop-demo'),
    notes: () => import('./output-interop/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/output-interop/stopwatch.ts`],
  },
  'take-until-destroyed': {
    component: () => import('./take-until-destroyed/take-until-destroyed-demo'),
    notes: () => import('./take-until-destroyed/notes.md'),
    exercises: () => import('./take-until-destroyed/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/take-until-destroyed/feed.ts`],
  },
  'when-to-use': {
    component: () => import('./when-to-use/when-to-use-demo'),
    notes: () => import('./when-to-use/notes.md'),
    exercises: () => import('./when-to-use/exercises.md'),
    factsTested: true,
  },
} satisfies TopicContent;
