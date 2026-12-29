import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/35-signal-forms';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'basic-form': {
    component: () => import('./basic-form/basic-form-demo'),
    notes: () => import('./basic-form/notes.md'),
    exercises: () => import('./basic-form/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/basic-form/profile-form.ts`],
  },
  validation: {
    component: () => import('./validation/validation-demo'),
    notes: () => import('./validation/notes.md'),
    exercises: () => import('./validation/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/validation/signup-form.ts`, `${FOLDER}/validation/signup-form.html`],
  },
  'custom-validate': {
    component: () => import('./custom-validate/custom-validate-demo'),
    notes: () => import('./custom-validate/notes.md'),
    exercises: () => import('./custom-validate/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/custom-validate/rules.ts`, `${FOLDER}/custom-validate/account-form.ts`],
  },
  'field-state': {
    component: () => import('./field-state/field-state-demo'),
    notes: () => import('./field-state/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/field-state/contact-form.ts`, `${FOLDER}/field-state/field-states.ts`],
  },
  'conditional-logic': {
    component: () => import('./conditional-logic/conditional-logic-demo'),
    notes: () => import('./conditional-logic/notes.md'),
    exercises: () => import('./conditional-logic/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/conditional-logic/order-form.ts`,
      `${FOLDER}/conditional-logic/order-form.html`,
    ],
  },
  arrays: {
    component: () => import('./arrays/arrays-demo'),
    notes: () => import('./arrays/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/arrays/team-form.ts`],
  },
  'async-submit': {
    component: () => import('./async-submit/async-submit-demo'),
    notes: () => import('./async-submit/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/async-submit/register-form.ts`, `${FOLDER}/async-submit/register-form.html`],
  },
  'custom-control': {
    component: () => import('./custom-control/custom-control-demo'),
    notes: () => import('./custom-control/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/custom-control/tags-input.ts`, `${FOLDER}/custom-control/post-form.ts`],
  },
  'reactive-interop': {
    component: () => import('./reactive-interop/reactive-interop-demo'),
    notes: () => import('./reactive-interop/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/reactive-interop/interop-forms.ts`],
  },
  'forms-compared': {
    component: () => import('./forms-compared/forms-compared-demo'),
    notes: () => import('./forms-compared/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/forms-compared/three-forms.ts`],
  },
} satisfies TopicContent;
