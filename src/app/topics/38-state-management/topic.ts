import { Topic } from '@core/models/topic.model';

export const stateManagementTopic: Topic = {
  id: 38,
  slug: 'state-management',
  title: 'State Management',
  part: 'state',
  outline: [
    'state-types',
    'signal-service-store',
    'behavior-subject-store',
    'ngrx-actions-reducers',
    'ngrx-selectors',
    'ngrx-effects',
    'ngrx-entity',
    'ngrx-signal-store',
    'facade',
    'choosing',
  ],
  lessons: [
    { slug: 'state-types', title: 'Kinds of state: local, shared, URL, server' },
    { slug: 'signal-service-store', title: 'A store from a service with signals' },
    { slug: 'behavior-subject-store', title: 'A store from a BehaviorSubject (the RxJS way)' },
    { slug: 'ngrx-actions-reducers', title: 'NgRx Store: actions and reducers' },
    { slug: 'ngrx-selectors', title: 'NgRx selectors: memoized reads' },
    { slug: 'ngrx-effects', title: 'NgRx effects: side effects outside components' },
    { slug: 'ngrx-entity', title: '@ngrx/entity and Store DevTools' },
    { slug: 'ngrx-signal-store', title: 'NgRx SignalStore' },
    { slug: 'facade', title: 'The facade pattern: hide the store' },
    { slug: 'choosing', title: 'Choosing: which state tool when' },
  ],
  content: () => import('./lessons'),
};
