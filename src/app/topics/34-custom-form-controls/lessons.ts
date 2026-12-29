import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/34-custom-form-controls';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'why-custom-controls': {
    component: () => import('./why-custom-controls/why-custom-controls-demo'),
    notes: () => import('./why-custom-controls/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/why-custom-controls/ratings.ts`,
      `${FOLDER}/why-custom-controls/forms-under-test.ts`,
    ],
  },
  'cva-methods': {
    component: () => import('./cva-methods/cva-methods-demo'),
    notes: () => import('./cva-methods/notes.md'),
    exercises: () => import('./cva-methods/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/cva-methods/logged-input.ts`],
  },
  'star-rating': {
    component: () => import('./star-rating/star-rating-demo'),
    notes: () => import('./star-rating/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/_controls/star-rating.ts`, `${FOLDER}/star-rating/review-form.ts`],
  },
  'toggle-switch': {
    component: () => import('./toggle-switch/toggle-switch-demo'),
    notes: () => import('./toggle-switch/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/_controls/toggle-switch.ts`, `${FOLDER}/toggle-switch/settings-form.ts`],
  },
  'cva-validation': {
    component: () => import('./cva-validation/cva-validation-demo'),
    notes: () => import('./cva-validation/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/_controls/quantity-stepper.ts`,
      `${FOLDER}/cva-validation/self-aware-stepper.ts`,
      `${FOLDER}/cva-validation/circular-stepper.ts`,
    ],
  },
  'works-everywhere': {
    component: () => import('./works-everywhere/works-everywhere-demo'),
    notes: () => import('./works-everywhere/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/works-everywhere/bindings.ts`],
  },
} satisfies TopicContent;
