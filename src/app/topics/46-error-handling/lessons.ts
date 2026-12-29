import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/46-error-handling';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'global-error-handler': {
    component: () => import('./global-error-handler/global-error-handler-demo'),
    notes: () => import('./global-error-handler/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/global-error-handler/app-error-handler.ts`,
      `${FOLDER}/global-error-handler/ramen-shop.ts`,
      `${FOLDER}/_shared/error-lab.ts`,
    ],
  },
  'error-layers': {
    component: () => import('./error-layers/error-layers-demo'),
    notes: () => import('./error-layers/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/error-layers/http-errors.ts`,
      `${FOLDER}/error-layers/menu-api.ts`,
      `${FOLDER}/error-layers/menu-routes.ts`,
    ],
  },
  'error-ui': {
    component: () => import('./error-ui/error-ui-demo'),
    notes: () => import('./error-ui/notes.md'),
    exercises: () => import('./error-ui/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/error-ui/dashboard.ts`, `${FOLDER}/error-ui/cards.ts`],
  },
  'defer-resource-errors': {
    component: () => import('./defer-resource-errors/defer-resource-errors-demo'),
    notes: () => import('./defer-resource-errors/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/defer-resource-errors/today-menu.ts`,
      `${FOLDER}/defer-resource-errors/reviews.ts`,
      `${FOLDER}/defer-resource-errors/stale-reviews.ts`,
    ],
  },
  'error-reporting': {
    component: () => import('./error-reporting/error-reporting-demo'),
    notes: () => import('./error-reporting/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/error-reporting/error-reporter.ts`, 'src/demo-session.ts'],
  },
} satisfies TopicContent;
