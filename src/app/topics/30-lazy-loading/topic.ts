import { Topic } from '@core/models/topic.model';

export const lazyLoadingTopic: Topic = {
  id: 30,
  slug: 'lazy-loading',
  title: 'Lazy Loading & Preloading',
  part: 'routing',
  outline: [
    'load-component',
    'load-children',
    'route-providers',
    'preloading',
    'route-reuse-strategy',
  ],
  lessons: [],
};
