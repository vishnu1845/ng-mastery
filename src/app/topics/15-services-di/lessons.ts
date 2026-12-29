import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/15-services-di';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'create-service': {
    component: () => import('./create-service/create-service-demo'),
    notes: () => import('./create-service/notes.md'),
    exercises: () => import('./create-service/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/create-service/price-calculator.ts`,
      `${FOLDER}/create-service/price-tags.ts`,
      `${FOLDER}/create-service/sale-section.ts`,
    ],
  },
  'service-decorator': {
    component: () => import('./service-decorator/service-decorator-demo'),
    notes: () => import('./service-decorator/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/service-decorator/candidates.ts`],
  },
  'inject-vs-constructor': {
    component: () => import('./inject-vs-constructor/inject-vs-constructor-demo'),
    notes: () => import('./inject-vs-constructor/notes.md'),
    exercises: () => import('./inject-vs-constructor/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/inject-vs-constructor/greeting-cards.ts`,
      `${FOLDER}/inject-vs-constructor/greeting-store.ts`,
      `${FOLDER}/inject-vs-constructor/inheritance.ts`,
    ],
  },
  singleton: {
    component: () => import('./singleton/singleton-demo'),
    notes: () => import('./singleton/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/singleton/like-store.ts`, `${FOLDER}/singleton/like-widgets.ts`],
  },
  'component-providers': {
    component: () => import('./component-providers/component-providers-demo'),
    notes: () => import('./component-providers/notes.md'),
    exercises: () => import('./component-providers/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/component-providers/chat.ts`,
      `${FOLDER}/component-providers/message-store.ts`,
    ],
  },
  'shared-state': {
    component: () => import('./shared-state/shared-state-demo'),
    notes: () => import('./shared-state/notes.md'),
    exercises: () => import('./shared-state/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/shared-state/users-store.ts`, `${FOLDER}/shared-state/user-views.ts`],
  },
} satisfies TopicContent;
