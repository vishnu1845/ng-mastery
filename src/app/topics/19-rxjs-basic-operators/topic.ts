import { Topic } from '@core/models/topic.model';

export const rxjsBasicOperatorsTopic: Topic = {
  id: 19,
  slug: 'rxjs-basic-operators',
  title: 'RxJS Operators: Basic & Filtering',
  part: 'rxjs',
  outline: [
    'map-filter',
    'tap',
    'take-skip',
    'distinct-until-changed',
    'debounce-throttle',
    'scan-reduce',
    'start-with',
    'custom-operator',
  ],
  lessons: [
    { slug: 'map-filter', title: 'map & filter' },
    { slug: 'tap', title: 'tap' },
    { slug: 'take-skip', title: 'take, skip, first & last' },
    { slug: 'distinct-until-changed', title: 'distinctUntilChanged' },
    { slug: 'debounce-throttle', title: 'debounceTime, throttleTime & delay' },
    { slug: 'scan-reduce', title: 'scan vs reduce' },
    { slug: 'start-with', title: 'startWith & endWith' },
    { slug: 'custom-operator', title: 'Write your own operator' },
  ],
  content: () => import('./lessons'),
};
