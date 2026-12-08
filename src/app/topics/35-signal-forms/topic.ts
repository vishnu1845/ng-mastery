import { Topic } from '@core/models/topic.model';

export const signalFormsTopic: Topic = {
  id: 35,
  slug: 'signal-forms',
  title: 'Signal Forms',
  part: 'forms',
  outline: [
    'basic-form',
    'validation',
    'custom-validate',
    'field-state',
    'conditional-logic',
    'arrays',
    'async-submit',
    'custom-control',
    'reactive-interop',
    'forms-compared',
  ],
  lessons: [
    { slug: 'basic-form', title: 'What Signal Forms are: form() & [formField]' },
    { slug: 'validation', title: 'Built-in validation rules' },
    { slug: 'custom-validate', title: 'Custom rules: validate() & validateTree()' },
    { slug: 'field-state', title: 'Field state signals' },
    { slug: 'conditional-logic', title: 'Conditional logic: disabled, hidden, readonly, when' },
    { slug: 'arrays', title: 'Arrays with applyEach()' },
    { slug: 'async-submit', title: 'Async validation & submit()' },
    { slug: 'custom-control', title: 'Custom controls (FormValueControl)' },
    { slug: 'reactive-interop', title: 'Migrating: Signal Forms ↔ reactive forms' },
    { slug: 'forms-compared', title: 'Template-driven vs reactive vs Signal Forms' },
  ],
  content: () => import('./lessons'),
};
