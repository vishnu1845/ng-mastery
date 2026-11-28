import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/19-rxjs-basic-operators';
const MARBLES = `${FOLDER}/_shared/marbles.ts`;

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'map-filter': {
    component: () => import('./map-filter/map-filter-demo'),
    notes: () => import('./map-filter/notes.md'),
    factsTested: true,
    files: [MARBLES],
  },
  tap: {
    component: () => import('./tap/tap-demo'),
    notes: () => import('./tap/notes.md'),
    factsTested: true,
  },
  'take-skip': {
    component: () => import('./take-skip/take-skip-demo'),
    notes: () => import('./take-skip/notes.md'),
    factsTested: true,
  },
  'distinct-until-changed': {
    component: () => import('./distinct-until-changed/distinct-until-changed-demo'),
    notes: () => import('./distinct-until-changed/notes.md'),
    factsTested: true,
  },
  'debounce-throttle': {
    component: () => import('./debounce-throttle/debounce-throttle-demo'),
    notes: () => import('./debounce-throttle/notes.md'),
    factsTested: true,
  },
  'scan-reduce': {
    component: () => import('./scan-reduce/scan-reduce-demo'),
    notes: () => import('./scan-reduce/notes.md'),
    factsTested: true,
  },
  'start-with': {
    component: () => import('./start-with/start-with-demo'),
    notes: () => import('./start-with/notes.md'),
    factsTested: true,
  },
  'custom-operator': {
    component: () => import('./custom-operator/custom-operator-demo'),
    notes: () => import('./custom-operator/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/custom-operator/operators.ts`],
  },
} satisfies TopicContent;
