import { Topic } from '@core/models/topic.model';

export const materialCdkA11yTopic: Topic = {
  id: 49,
  slug: 'material-cdk-a11y',
  title: 'Angular Material, CDK & Accessibility',
  part: 'extras',
  outline: [
    'material-setup',
    'material-components',
    'cdk-overlay',
    'cdk-drag-drop',
    'angular-aria',
    'accessibility',
  ],
  lessons: [
    { slug: 'material-setup', title: 'Setting up Angular Material and its Material 3 theme' },
    {
      slug: 'material-components',
      title: 'Everyday Material: table, dialog, form field, snack bar',
    },
    { slug: 'cdk-overlay', title: 'CDK Overlay: floating panels in the top layer' },
    { slug: 'cdk-drag-drop', title: 'CDK drag and drop: sortable lists and boards' },
    { slug: 'angular-aria', title: 'Angular Aria: accessible behaviour with no styles' },
    { slug: 'accessibility', title: 'Accessibility basics: semantic HTML, ARIA and the keyboard' },
  ],
  content: () => import('./lessons'),
};
