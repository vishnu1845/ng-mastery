import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/23-http-client';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'provide-http-client': {
    component: () => import('./provide-http-client/provide-http-client-demo'),
    notes: () => import('./provide-http-client/notes.md'),
    factsTested: true,
  },
  crud: {
    component: () => import('./crud/crud-demo'),
    notes: () => import('./crud/notes.md'),
    exercises: () => import('./crud/exercises.md'),
    factsTested: true,
  },
  'api-service': {
    component: () => import('./api-service/api-service-demo'),
    notes: () => import('./api-service/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/api-service/users-api.ts`, `${FOLDER}/api-service/user-list.ts`],
  },
  'params-headers': {
    component: () => import('./params-headers/params-headers-demo'),
    notes: () => import('./params-headers/notes.md'),
    exercises: () => import('./params-headers/exercises.md'),
    factsTested: true,
  },
  'full-response': {
    component: () => import('./full-response/full-response-demo'),
    notes: () => import('./full-response/notes.md'),
    exercises: () => import('./full-response/exercises.md'),
    factsTested: true,
  },
  errors: {
    component: () => import('./errors/errors-demo'),
    notes: () => import('./errors/notes.md'),
    exercises: () => import('./errors/exercises.md'),
    factsTested: true,
  },
  'upload-progress': {
    component: () => import('./upload-progress/upload-progress-demo'),
    notes: () => import('./upload-progress/notes.md'),
    factsTested: true,
  },
  'http-context': {
    component: () => import('./http-context/http-context-demo'),
    notes: () => import('./http-context/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/http-context/cache-interceptor.ts`],
  },
  'real-api': {
    component: () => import('./real-api/real-api-demo'),
    notes: () => import('./real-api/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/real-api/github-api.ts`],
  },
  'cors-proxy': {
    component: () => import('./cors-proxy/cors-proxy-demo'),
    notes: () => import('./cors-proxy/notes.md'),
    factsTested: true,
  },
} satisfies TopicContent;
