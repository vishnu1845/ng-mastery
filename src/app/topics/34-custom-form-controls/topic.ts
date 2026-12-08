import { Topic } from '@core/models/topic.model';

export const customFormControlsTopic: Topic = {
  id: 34,
  slug: 'custom-form-controls',
  title: 'Custom Form Controls (ControlValueAccessor)',
  part: 'forms',
  outline: [
    'why-custom-controls',
    'cva-methods',
    'star-rating',
    'toggle-switch',
    'cva-validation',
    'works-everywhere',
  ],
  lessons: [
    { slug: 'why-custom-controls', title: 'Why custom form controls?' },
    { slug: 'cva-methods', title: 'ControlValueAccessor & NG_VALUE_ACCESSOR' },
    { slug: 'star-rating', title: 'Example: a star rating' },
    { slug: 'toggle-switch', title: 'Example: a toggle switch without a CVA (Angular 22)' },
    { slug: 'cva-validation', title: 'Validation inside a custom control' },
    { slug: 'works-everywhere', title: 'One control, every forms API' },
  ],
  content: () => import('./lessons'),
};
