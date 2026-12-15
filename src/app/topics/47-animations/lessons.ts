import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/47-animations';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'animate-enter-leave': {
    component: () => import('./animate-enter-leave/animate-enter-leave-demo'),
    notes: () => import('./animate-enter-leave/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/animate-enter-leave/toast.ts`],
  },
  'list-animations': {
    component: () => import('./list-animations/list-animations-demo'),
    notes: () => import('./list-animations/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/list-animations/order-queue.ts`],
  },
  'view-transitions': {
    component: () => import('./view-transitions/view-transitions-demo'),
    notes: () => import('./view-transitions/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/view-transitions/dish-routes.ts`],
  },
  'legacy-animations': {
    component: () => import('./legacy-animations/legacy-animations-demo'),
    notes: () => import('./legacy-animations/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/legacy-animations/legacy-toast.ts`,
      `${FOLDER}/animate-enter-leave/toast.ts`,
    ],
  },
} satisfies TopicContent;
