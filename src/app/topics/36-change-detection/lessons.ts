import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/36-change-detection';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'how-it-works': {
    component: () => import('./how-it-works/how-it-works-demo'),
    notes: () => import('./how-it-works/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/how-it-works/triggers.ts`],
  },
  'zone-vs-zoneless': {
    component: () => import('./zone-vs-zoneless/zone-vs-zoneless-demo'),
    notes: () => import('./zone-vs-zoneless/notes.md'),
    exercises: () => import('./zone-vs-zoneless/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/zone-vs-zoneless/timer-counters.ts`, `${FOLDER}/_shared/zone-app.ts`],
  },
  'run-outside-angular': {
    component: () => import('./run-outside-angular/run-outside-angular-demo'),
    notes: () => import('./run-outside-angular/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/run-outside-angular/mouse-tracker.ts`],
  },
  'onpush-vs-eager': {
    component: () => import('./onpush-vs-eager/onpush-vs-eager-demo'),
    notes: () => import('./onpush-vs-eager/notes.md'),
    exercises: () => import('./onpush-vs-eager/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/onpush-vs-eager/strategy-board.ts`],
  },
  immutability: {
    component: () => import('./immutability/immutability-demo'),
    notes: () => import('./immutability/notes.md'),
    exercises: () => import('./immutability/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/immutability/lists.ts`],
  },
  'change-detector-ref': {
    component: () => import('./change-detector-ref/change-detector-ref-demo'),
    notes: () => import('./change-detector-ref/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/change-detector-ref/tickers.ts`],
  },
  ng0100: {
    component: () => import('./ng0100/ng0100-demo'),
    notes: () => import('./ng0100/notes.md'),
    exercises: () => import('./ng0100/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/ng0100/status-cards.ts`],
  },
  'signals-precision': {
    component: () => import('./signals-precision/signals-precision-demo'),
    notes: () => import('./signals-precision/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/signals-precision/render-tree.ts`],
  },
} satisfies TopicContent;
