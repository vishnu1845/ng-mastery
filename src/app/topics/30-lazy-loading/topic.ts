import { Topic } from '@core/models/topic.model';

export const lazyLoadingTopic: Topic = {
  id: 30,
  slug: 'lazy-loading',
  title: 'Lazy Loading & Preloading',
  part: 'routing',
  outline: [
    'why-lazy',
    'load-component',
    'load-children',
    'route-providers',
    'preloading',
    'can-match',
    'chunks',
    'ngmodule-lazy',
    'route-reuse',
  ],
  lessons: [
    { slug: 'why-lazy', title: 'What lazy loading is & why' },
    { slug: 'load-component', title: 'loadComponent' },
    { slug: 'load-children', title: 'loadChildren (a routes file)' },
    { slug: 'route-providers', title: 'Route providers & their injector' },
    { slug: 'preloading', title: 'Preloading strategies (withPreloading)' },
    { slug: 'can-match', title: 'Lazy loading + canMatch' },
    { slug: 'chunks', title: 'How lazy routes become chunks' },
    { slug: 'ngmodule-lazy', title: 'Legacy: NgModule, forRoot() & forChild()' },
    { slug: 'route-reuse', title: 'Keeping pages alive: RouteReuseStrategy' },
  ],
  content: () => import('./lessons'),
};
