import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/18-rxjs-subjects';
const LAB = `${FOLDER}/_shared/lab-subject.ts`;

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  subject: {
    component: () => import('./subject/subject-demo'),
    notes: () => import('./subject/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/subject/notification-bus.ts`, LAB],
  },
  'behavior-subject': {
    component: () => import('./behavior-subject/behavior-subject-demo'),
    notes: () => import('./behavior-subject/notes.md'),
    factsTested: true,
    files: [LAB],
  },
  'replay-subject': {
    component: () => import('./replay-subject/replay-subject-demo'),
    notes: () => import('./replay-subject/notes.md'),
    factsTested: true,
    files: [LAB],
  },
  'async-subject': {
    component: () => import('./async-subject/async-subject-demo'),
    notes: () => import('./async-subject/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/async-subject/config-loader.ts`],
  },
  'late-subscriber-lab': {
    component: () => import('./late-subscriber-lab/late-subscriber-lab-demo'),
    notes: () => import('./late-subscriber-lab/notes.md'),
    factsTested: true,
    files: [LAB],
  },
  'subject-store': {
    component: () => import('./subject-store/subject-store-demo'),
    notes: () => import('./subject-store/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/subject-store/task-store.ts`, `${FOLDER}/subject-store/task-views.ts`],
  },
} satisfies TopicContent;
