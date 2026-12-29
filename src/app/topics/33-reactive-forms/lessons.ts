import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/33-reactive-forms';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'controls-groups': {
    component: () => import('./controls-groups/controls-groups-demo'),
    notes: () => import('./controls-groups/notes.md'),
    exercises: () => import('./controls-groups/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/controls-groups/profile-form.ts`, `${FOLDER}/controls-groups/mistakes.ts`],
  },
  'form-builder': {
    component: () => import('./form-builder/form-builder-demo'),
    notes: () => import('./form-builder/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/form-builder/signup-builder.ts`],
  },
  'typed-forms': {
    component: () => import('./typed-forms/typed-forms-demo'),
    notes: () => import('./typed-forms/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/typed-forms/typed-checks.ts`],
  },
  'set-vs-patch': {
    component: () => import('./set-vs-patch/set-vs-patch-demo'),
    notes: () => import('./set-vs-patch/notes.md'),
    exercises: () => import('./set-vs-patch/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/set-vs-patch/user-edit.ts`],
  },
  validators: {
    component: () => import('./validators/validators-demo'),
    notes: () => import('./validators/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/validators/business-form.ts`],
  },
  'custom-validators': {
    component: () => import('./custom-validators/custom-validators-demo'),
    notes: () => import('./custom-validators/notes.md'),
    exercises: () => import('./custom-validators/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/custom-validators/username-validators.ts`,
      `${FOLDER}/custom-validators/username-form.ts`,
    ],
  },
  'cross-field': {
    component: () => import('./cross-field/cross-field-demo'),
    notes: () => import('./cross-field/notes.md'),
    exercises: () => import('./cross-field/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/cross-field/cross-field-validators.ts`,
      `${FOLDER}/cross-field/password-form.ts`,
    ],
  },
  'async-validators': {
    component: () => import('./async-validators/async-validators-demo'),
    notes: () => import('./async-validators/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/async-validators/username-check.ts`,
      `${FOLDER}/async-validators/signup-async.ts`,
    ],
  },
  'enable-disable': {
    component: () => import('./enable-disable/enable-disable-demo'),
    notes: () => import('./enable-disable/notes.md'),
    exercises: () => import('./enable-disable/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/enable-disable/delivery-form.ts`],
  },
  'value-changes': {
    component: () => import('./value-changes/value-changes-demo'),
    notes: () => import('./value-changes/notes.md'),
    exercises: () => import('./value-changes/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/value-changes/city-search.ts`],
  },
  'form-array': {
    component: () => import('./form-array/form-array-demo'),
    notes: () => import('./form-array/notes.md'),
    exercises: () => import('./form-array/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/form-array/phones-form.ts`],
  },
  'dynamic-json-form': {
    component: () => import('./dynamic-json-form/dynamic-json-form-demo'),
    notes: () => import('./dynamic-json-form/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/dynamic-json-form/field-config.ts`,
      `${FOLDER}/dynamic-json-form/dynamic-form.ts`,
      `${FOLDER}/dynamic-json-form/dynamic-form.html`,
    ],
  },
  'crud-form': {
    component: () => import('./crud-form/crud-form-demo'),
    notes: () => import('./crud-form/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/crud-form/users-crud.ts`, `${FOLDER}/crud-form/users-crud.html`],
  },
} satisfies TopicContent;
