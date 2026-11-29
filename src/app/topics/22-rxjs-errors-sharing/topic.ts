import { Topic } from '@core/models/topic.model';

export const rxjsErrorsSharingTopic: Topic = {
  id: 22,
  slug: 'rxjs-errors-sharing',
  title: 'RxJS Error Handling, Sharing & Unsubscribing',
  part: 'rxjs',
  outline: ['catch-error', 'retry', 'finalize', 'share-replay', 'unsubscribe-patterns', 'polling'],
  lessons: [
    { slug: 'catch-error', title: 'catchError' },
    { slug: 'retry', title: 'retry' },
    { slug: 'finalize', title: 'finalize' },
    { slug: 'share-replay', title: 'share vs shareReplay' },
    { slug: 'unsubscribe-patterns', title: 'Unsubscribe patterns' },
    { slug: 'polling', title: 'Polling' },
  ],
  content: () => import('./lessons'),
};
