import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/27-resources';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  resource: {
    component: () => import('./resource/resource-demo'),
    notes: () => import('./resource/notes.md'),
    exercises: () => import('./resource/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/_shared/fake-api.ts`],
  },
  'rx-resource': {
    component: () => import('./rx-resource/rx-resource-demo'),
    notes: () => import('./rx-resource/notes.md'),
    factsTested: true,
  },
  'http-resource': {
    component: () => import('./http-resource/http-resource-demo'),
    notes: () => import('./http-resource/notes.md'),
    exercises: () => import('./http-resource/exercises.md'),
    factsTested: true,
  },
  'status-reload': {
    component: () => import('./status-reload/status-reload-demo'),
    notes: () => import('./status-reload/notes.md'),
    exercises: () => import('./status-reload/exercises.md'),
    factsTested: true,
  },
  'local-updates': {
    component: () => import('./local-updates/local-updates-demo'),
    notes: () => import('./local-updates/notes.md'),
    exercises: () => import('./local-updates/exercises.md'),
    factsTested: true,
  },
  cancellation: {
    component: () => import('./cancellation/cancellation-demo'),
    notes: () => import('./cancellation/notes.md'),
    exercises: () => import('./cancellation/exercises.md'),
    factsTested: true,
  },
  streaming: {
    component: () => import('./streaming/streaming-demo'),
    notes: () => import('./streaming/notes.md'),
    factsTested: true,
  },
  snapshots: {
    component: () => import('./snapshots/snapshots-demo'),
    notes: () => import('./snapshots/notes.md'),
    factsTested: true,
  },
  'vs-subscribe': {
    component: () => import('./vs-subscribe/vs-subscribe-demo'),
    notes: () => import('./vs-subscribe/notes.md'),
    factsTested: true,
  },
  'details-page': {
    component: () => import('./details-page/details-page-demo'),
    notes: () => import('./details-page/notes.md'),
    factsTested: true,
  },
} satisfies TopicContent;
