import { Topic } from '@core/models/topic.model';

export const changeDetectionTopic: Topic = {
  id: 36,
  slug: 'change-detection',
  title: 'Change Detection (Zone.js, Zoneless, OnPush)',
  part: 'rendering',
  outline: [
    'how-it-works',
    'zone-vs-zoneless',
    'run-outside-angular',
    'onpush-vs-eager',
    'immutability',
    'change-detector-ref',
    'ng0100',
    'signals-precision',
  ],
  lessons: [
    { slug: 'how-it-works', title: 'How change detection works (zoneless)' },
    { slug: 'zone-vs-zoneless', title: 'Zone.js vs zoneless' },
    { slug: 'run-outside-angular', title: 'NgZone.runOutsideAngular() in Zone.js apps' },
    { slug: 'onpush-vs-eager', title: 'OnPush vs Eager (OnPush is the default in v22)' },
    { slug: 'immutability', title: 'Immutability: new references, not mutations' },
    {
      slug: 'change-detector-ref',
      title: 'ChangeDetectorRef: markForCheck, detectChanges, detach',
    },
    { slug: 'ng0100', title: 'NG0100: ExpressionChangedAfterItHasBeenChecked' },
    { slug: 'signals-precision', title: 'Signals: refreshing only what changed' },
  ],
  content: () => import('./lessons'),
};
