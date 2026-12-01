import { Topic } from '@core/models/topic.model';

export const resourcesTopic: Topic = {
  id: 27,
  slug: 'resources',
  title: 'Resources (resource, rxResource, httpResource)',
  part: 'reactivity',
  outline: [
    'resource',
    'rx-resource',
    'http-resource',
    'status-reload',
    'local-updates',
    'cancellation',
    'streaming',
    'snapshots',
    'vs-subscribe',
    'details-page',
  ],
  lessons: [
    { slug: 'resource', title: 'resource()' },
    { slug: 'rx-resource', title: 'rxResource()' },
    { slug: 'http-resource', title: 'httpResource()' },
    { slug: 'status-reload', title: 'Status & reload()' },
    { slug: 'local-updates', title: 'Local updates: set() & update()' },
    { slug: 'cancellation', title: 'Cancellation (abortSignal)' },
    { slug: 'streaming', title: 'Streaming resources' },
    { slug: 'snapshots', title: 'snapshot() & resourceFromSnapshots()' },
    { slug: 'vs-subscribe', title: 'Resource vs subscribe() vs toSignal()' },
    { slug: 'details-page', title: 'Real example: a details page' },
  ],
  content: () => import('./lessons'),
};
