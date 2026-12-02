import { Topic } from '@core/models/topic.model';

export const templateDrivenFormsTopic: Topic = {
  id: 32,
  slug: 'template-driven-forms',
  title: 'Template-Driven Forms',
  part: 'forms',
  outline: [
    'three-approaches',
    'ng-model',
    'model-group',
    'html-validation',
    'error-messages',
    'control-states',
    'css-classes',
    'ng-model-options',
    'custom-validators',
    'reset',
  ],
  lessons: [
    { slug: 'three-approaches', title: 'Forms in Angular: the 3 approaches' },
    { slug: 'ng-model', title: 'FormsModule: ngForm & ngModel' },
    { slug: 'model-group', title: 'ngModelGroup & forms across components' },
    { slug: 'html-validation', title: 'Validation with HTML attributes' },
    { slug: 'error-messages', title: 'Showing error messages' },
    { slug: 'control-states', title: 'Form & control states' },
    { slug: 'css-classes', title: 'Automatic CSS classes' },
    { slug: 'ng-model-options', title: 'ngModelOptions: updateOn & standalone' },
    { slug: 'custom-validators', title: 'Custom & async validator directives' },
    { slug: 'reset', title: 'reset() vs resetForm()' },
  ],
  content: () => import('./lessons'),
};
