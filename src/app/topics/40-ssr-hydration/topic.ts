import { Topic } from '@core/models/topic.model';

export const ssrHydrationTopic: Topic = {
  id: 40,
  slug: 'ssr-hydration',
  title: 'SSR, SSG & Hydration',
  part: 'ssr',
  outline: [
    'rendering-modes',
    'how-this-app-renders',
    'browser-only-code',
    'hybrid-routes',
    'seo-meta',
    'hydration-event-replay',
    'incremental-hydration',
    'transfer-cache',
    'skip-hydration',
    'pending-tasks',
  ],
  lessons: [
    { slug: 'rendering-modes', title: 'Rendering modes: CSR, SSR and SSG' },
    { slug: 'how-this-app-renders', title: 'How this site renders: a case study' },
    {
      slug: 'browser-only-code',
      title: 'Browser-only code: window, localStorage, afterNextRender',
    },
    { slug: 'hybrid-routes', title: 'Hybrid rendering: a render mode per route' },
    { slug: 'seo-meta', title: 'SEO: Title, Meta and canonical links' },
    { slug: 'hydration-event-replay', title: 'Hydration and event replay' },
    { slug: 'incremental-hydration', title: 'Incremental hydration: @defer (hydrate on …)' },
    { slug: 'transfer-cache', title: 'HTTP transfer cache and TransferState' },
    { slug: 'skip-hydration', title: 'ngSkipHydration and hydration mismatches' },
    { slug: 'pending-tasks', title: 'PendingTasks: what the server waits for' },
  ],
  content: () => import('./lessons'),
};
