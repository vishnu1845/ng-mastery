import { Topic } from '@core/models/topic.model';

export const advancedSignalsTopic: Topic = {
  id: 25,
  slug: 'advanced-signals',
  title: 'Advanced Signals',
  part: 'reactivity',
  outline: [
    'linked-signal',
    'untracked',
    'equality',
    'readonly',
    'effect-cleanup',
    'which-one',
    'debounced',
    'mistakes',
  ],
  lessons: [
    { slug: 'linked-signal', title: 'linkedSignal()' },
    { slug: 'untracked', title: 'untracked()' },
    { slug: 'equality', title: 'Signal equality' },
    { slug: 'readonly', title: 'asReadonly()' },
    { slug: 'effect-cleanup', title: 'Effect cleanup & EffectRef' },
    { slug: 'which-one', title: 'computed vs effect vs linkedSignal' },
    { slug: 'debounced', title: 'debounced() (experimental)' },
    { slug: 'mistakes', title: 'Common signal mistakes' },
  ],
  content: () => import('./lessons'),
};
