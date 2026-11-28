import { Topic } from '@core/models/topic.model';

export const servicesDiTopic: Topic = {
  id: 15,
  slug: 'services-di',
  title: 'Services & Dependency Injection',
  part: 'di',
  outline: [
    'create-service',
    'service-decorator',
    'inject-vs-constructor',
    'singleton',
    'component-providers',
    'shared-state',
  ],
  lessons: [
    { slug: 'create-service', title: 'Services & dependency injection' },
    { slug: 'service-decorator', title: '@Service() vs @Injectable()' },
    { slug: 'inject-vs-constructor', title: 'inject() vs constructor injection' },
    { slug: 'singleton', title: 'Singleton services' },
    { slug: 'component-providers', title: 'Component-level providers' },
    { slug: 'shared-state', title: 'Sharing state with a service' },
  ],
  content: () => import('./lessons'),
};
