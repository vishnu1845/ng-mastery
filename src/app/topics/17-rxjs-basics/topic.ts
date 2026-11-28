import { Topic } from '@core/models/topic.model';

export const rxjsBasicsTopic: Topic = {
  id: 17,
  slug: 'rxjs-basics',
  title: 'Observables & RxJS Basics',
  part: 'rxjs',
  outline: [
    'observable-anatomy',
    'creation-functions',
    'subscribe-unsubscribe',
    'pipe',
    'promise-vs-observable',
    'observable-to-promise',
    'cold-vs-hot',
  ],
  lessons: [
    { slug: 'observable-anatomy', title: 'Observable, Observer, Subscription' },
    { slug: 'creation-functions', title: 'Creation functions' },
    { slug: 'subscribe-unsubscribe', title: 'Subscribe & unsubscribe' },
    { slug: 'pipe', title: 'pipe() & operators' },
    { slug: 'promise-vs-observable', title: 'Promise vs Observable' },
    { slug: 'observable-to-promise', title: 'firstValueFrom & lastValueFrom' },
    { slug: 'cold-vs-hot', title: 'Cold vs hot' },
  ],
  content: () => import('./lessons'),
};
