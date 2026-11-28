import { Topic } from '@core/models/topic.model';

export const advancedDiTopic: Topic = {
  id: 16,
  slug: 'advanced-di',
  title: 'Advanced DI: Providers, Tokens & Injectors',
  part: 'di',
  outline: [
    'injector-tree',
    'provider-types',
    'injection-token',
    'multi-providers',
    'provide-functions',
    'resolution-modifiers',
    'view-providers',
    'injection-context',
  ],
  lessons: [
    { slug: 'injector-tree', title: 'The injector tree' },
    { slug: 'provider-types', title: 'Provider types & forwardRef' },
    { slug: 'injection-token', title: 'InjectionToken' },
    { slug: 'multi-providers', title: 'Multi providers' },
    { slug: 'provide-functions', title: 'provideX() functions vs forRoot()' },
    { slug: 'resolution-modifiers', title: 'Resolution modifiers' },
    { slug: 'view-providers', title: 'providers vs viewProviders' },
    { slug: 'injection-context', title: 'The injection context' },
  ],
  content: () => import('./lessons'),
};
