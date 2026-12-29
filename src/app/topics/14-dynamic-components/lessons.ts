import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/14-dynamic-components';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'create-component': {
    component: () => import('./create-component/create-component-demo'),
    notes: () => import('./create-component/notes.md'),
    exercises: () => import('./create-component/exercises.md'),
    files: [`${FOLDER}/create-component/toast.ts`],
  },
  'input-output-binding': {
    component: () => import('./input-output-binding/input-output-binding-demo'),
    notes: () => import('./input-output-binding/notes.md'),
    exercises: () => import('./input-output-binding/exercises.md'),
    files: [`${FOLDER}/input-output-binding/rating-widget.ts`],
  },
  'ng-component-outlet': {
    component: () => import('./ng-component-outlet/ng-component-outlet-demo'),
    notes: () => import('./ng-component-outlet/notes.md'),
    exercises: () => import('./ng-component-outlet/exercises.md'),
    files: [`${FOLDER}/ng-component-outlet/widgets.ts`],
  },
  'lazy-component': {
    component: () => import('./lazy-component/lazy-component-demo'),
    notes: () => import('./lazy-component/notes.md'),
    files: [`${FOLDER}/lazy-component/heavy-chart.ts`],
  },
  'dialog-service': {
    component: () => import('./dialog-service/dialog-service-demo'),
    notes: () => import('./dialog-service/notes.md'),
    files: [
      `${FOLDER}/dialog-service/dialog-service.ts`,
      `${FOLDER}/dialog-service/confirm-dialog.ts`,
    ],
  },
  'angular-elements': {
    component: () => import('./angular-elements/angular-elements-demo'),
    notes: () => import('./angular-elements/notes.md'),
    files: [`${FOLDER}/angular-elements/register.ts`, `${FOLDER}/angular-elements/like-badge.ts`],
  },
} satisfies TopicContent;
