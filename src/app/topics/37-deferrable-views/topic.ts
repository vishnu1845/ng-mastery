import { Topic } from '@core/models/topic.model';

export const deferrableViewsTopic: Topic = {
  id: 37,
  slug: 'deferrable-views',
  title: 'Deferrable Views (@defer)',
  part: 'rendering',
  outline: [
    'defer-blocks',
    'loading-states',
    'triggers',
    'prefetch',
    'what-gets-deferred',
    'defer-vs-lazy-route',
    'testing-defer',
  ],
  lessons: [
    { slug: 'defer-blocks', title: 'What @defer is & why' },
    { slug: 'loading-states', title: '@placeholder, @loading, @error (minimum & after)' },
    {
      slug: 'triggers',
      title: 'Triggers: idle, viewport, interaction, hover, immediate, timer, when',
    },
    { slug: 'prefetch', title: 'prefetch: download early, render later' },
    { slug: 'what-gets-deferred', title: 'What really gets deferred (and what does not)' },
    { slug: 'defer-vs-lazy-route', title: '@defer vs a lazy route' },
    { slug: 'testing-defer', title: 'Testing @defer: Manual and Playthrough' },
  ],
  content: () => import('./lessons'),
};
