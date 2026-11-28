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
  lessons: [],
};
