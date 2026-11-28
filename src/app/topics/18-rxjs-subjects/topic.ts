import { Topic } from '@core/models/topic.model';

export const rxjsSubjectsTopic: Topic = {
  id: 18,
  slug: 'rxjs-subjects',
  title: 'Subjects',
  part: 'rxjs',
  outline: [
    'subject',
    'behavior-subject',
    'replay-subject',
    'async-subject',
    'late-subscriber-lab',
    'subject-store',
  ],
  lessons: [
    { slug: 'subject', title: 'Subject' },
    { slug: 'behavior-subject', title: 'BehaviorSubject' },
    { slug: 'replay-subject', title: 'ReplaySubject' },
    { slug: 'async-subject', title: 'AsyncSubject' },
    { slug: 'late-subscriber-lab', title: 'Late subscriber lab' },
    { slug: 'subject-store', title: 'A store with a Subject' },
  ],
  content: () => import('./lessons'),
};
