import { Topic } from '@core/models/topic.model';

export const errorHandlingTopic: Topic = {
  id: 46,
  slug: 'error-handling',
  title: 'Global Error Handling',
  part: 'security',
  outline: [
    'global-error-handler',
    'error-layers',
    'error-ui',
    'defer-resource-errors',
    'error-reporting',
  ],
  lessons: [
    { slug: 'global-error-handler', title: 'A global ErrorHandler' },
    { slug: 'error-layers', title: 'Catch errors in layers: HTTP, router, component' },
    { slug: 'error-ui', title: 'Error UI with @boundary' },
    { slug: 'defer-resource-errors', title: 'Errors in @defer blocks and resources' },
    { slug: 'error-reporting', title: 'Report errors to a server' },
  ],
  content: () => import('./lessons'),
};
