import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/32-template-driven-forms';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'three-approaches': {
    component: () => import('./three-approaches/three-approaches-demo'),
    notes: () => import('./three-approaches/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/three-approaches/td-form.ts`,
      `${FOLDER}/three-approaches/reactive-form.ts`,
      `${FOLDER}/three-approaches/signal-form.ts`,
    ],
  },
  'ng-model': {
    component: () => import('./ng-model/ng-model-demo'),
    notes: () => import('./ng-model/notes.md'),
    exercises: () => import('./ng-model/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/ng-model/profile-form.ts`, `${FOLDER}/ng-model/mistakes.ts`],
  },
  'model-group': {
    component: () => import('./model-group/model-group-demo'),
    notes: () => import('./model-group/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/model-group/checkout-form.ts`, `${FOLDER}/model-group/address-fields.ts`],
  },
  'html-validation': {
    component: () => import('./html-validation/html-validation-demo'),
    notes: () => import('./html-validation/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/html-validation/validator-playground.ts`,
      `${FOLDER}/html-validation/validator-playground.html`,
    ],
  },
  'error-messages': {
    component: () => import('./error-messages/error-messages-demo'),
    notes: () => import('./error-messages/notes.md'),
    exercises: () => import('./error-messages/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/error-messages/signup-form.ts`,
      `${FOLDER}/error-messages/signup-form.html`,
      'src/app/shared/forms/field-errors.ts',
      'src/styles/_forms.scss',
    ],
  },
  'control-states': {
    component: () => import('./control-states/control-states-demo'),
    notes: () => import('./control-states/notes.md'),
    exercises: () => import('./control-states/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/control-states/states-form.ts`, `${FOLDER}/_shared/state-table.ts`],
  },
  'css-classes': {
    component: () => import('./css-classes/css-classes-demo'),
    notes: () => import('./css-classes/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/css-classes/classes-form.ts`, 'src/styles/_forms.scss'],
  },
  'ng-model-options': {
    component: () => import('./ng-model-options/ng-model-options-demo'),
    notes: () => import('./ng-model-options/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/ng-model-options/update-on-form.ts`],
  },
  'custom-validators': {
    component: () => import('./custom-validators/custom-validators-demo'),
    notes: () => import('./custom-validators/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/custom-validators/no-spaces.ts`,
      `${FOLDER}/custom-validators/passwords-match.ts`,
      `${FOLDER}/custom-validators/username-free.ts`,
      `${FOLDER}/custom-validators/account-form.html`,
    ],
  },
  reset: {
    component: () => import('./reset/reset-demo'),
    notes: () => import('./reset/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/reset/reset-form.ts`],
  },
} satisfies TopicContent;
