import { Topic } from '@core/models/topic.model';

export const dynamicComponentsTopic: Topic = {
  id: 14,
  slug: 'dynamic-components',
  title: 'Dynamic Components',
  part: 'components',
  outline: [
    'create-component',
    'input-output-binding',
    'ng-component-outlet',
    'lazy-component',
    'dialog-service',
    'angular-elements',
  ],
  lessons: [
    { slug: 'create-component', title: 'ViewContainerRef.createComponent()' },
    { slug: 'input-output-binding', title: 'inputBinding(), outputBinding() & setInput()' },
    { slug: 'ng-component-outlet', title: 'NgComponentOutlet' },
    { slug: 'lazy-component', title: 'Lazy-loading a component with import()' },
    { slug: 'dialog-service', title: 'A dialog service with createComponent()' },
    { slug: 'angular-elements', title: 'Angular Elements' },
  ],
  content: () => import('./lessons'),
};
