import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/49-material-cdk-a11y';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'material-setup': {
    component: () => import('./material-setup/material-setup-demo'),
    notes: () => import('./material-setup/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/material-setup/order-card.ts`, `${FOLDER}/material-setup/order-card.scss`],
  },
  'material-components': {
    component: () => import('./material-components/material-components-demo'),
    notes: () => import('./material-components/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/material-components/ninja-roster.ts`,
      `${FOLDER}/material-components/ninja-roster.html`,
      `${FOLDER}/material-components/add-ninja-dialog.ts`,
      `${FOLDER}/_shared/material-theme.scss`,
    ],
  },
  'cdk-overlay': {
    component: () => import('./cdk-overlay/cdk-overlay-demo'),
    notes: () => import('./cdk-overlay/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/cdk-overlay/topping-picker.ts`],
  },
  'cdk-drag-drop': {
    component: () => import('./cdk-drag-drop/cdk-drag-drop-demo'),
    notes: () => import('./cdk-drag-drop/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/cdk-drag-drop/order-board.ts`],
  },
  'angular-aria': {
    component: () => import('./angular-aria/angular-aria-demo'),
    notes: () => import('./angular-aria/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/angular-aria/ramen-counter.ts`],
  },
  accessibility: {
    component: () => import('./accessibility/accessibility-demo'),
    notes: () => import('./accessibility/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/accessibility/order-desk.ts`],
  },
} satisfies TopicContent;
