import { Topic } from '@core/models/topic.model';

export const guardsResolversTopic: Topic = {
  id: 31,
  slug: 'guards-resolvers',
  title: 'Route Guards & Resolvers',
  part: 'routing',
  outline: [
    'can-activate',
    'return-types',
    'can-activate-child',
    'can-deactivate',
    'can-match',
    'order',
    'resolvers',
    'run-guards-resolvers',
    'route-resources',
  ],
  lessons: [
    { slug: 'can-activate', title: 'canActivate: auth & roles' },
    { slug: 'return-types', title: 'Guard return types & RedirectCommand' },
    { slug: 'can-activate-child', title: 'canActivateChild' },
    { slug: 'can-deactivate', title: 'canDeactivate (unsaved changes)' },
    { slug: 'can-match', title: 'canMatch, feature flags & why canLoad is deprecated' },
    { slug: 'order', title: 'Guard order & class-based guards' },
    { slug: 'resolvers', title: 'Resolvers (ResolveFn)' },
    { slug: 'run-guards-resolvers', title: 'runGuardsAndResolvers' },
    { slug: 'route-resources', title: 'Route resources (22.2 preview)' },
  ],
  content: () => import('./lessons'),
};
