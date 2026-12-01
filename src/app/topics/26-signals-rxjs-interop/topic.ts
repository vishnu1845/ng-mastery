import { Topic } from '@core/models/topic.model';

export const signalsRxjsInteropTopic: Topic = {
  id: 26,
  slug: 'signals-rxjs-interop',
  title: 'Signals ↔ RxJS Interop',
  part: 'reactivity',
  outline: ['to-signal', 'to-observable', 'output-interop', 'take-until-destroyed', 'when-to-use'],
  lessons: [
    { slug: 'to-signal', title: 'toSignal()' },
    { slug: 'to-observable', title: 'toObservable()' },
    { slug: 'output-interop', title: 'outputFromObservable() & outputToObservable()' },
    { slug: 'take-until-destroyed', title: 'takeUntilDestroyed()' },
    { slug: 'when-to-use', title: 'Signals vs RxJS: when to use which' },
  ],
  content: () => import('./lessons'),
};
