import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/24-http-interceptors';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'auth-token': {
    component: () => import('./auth-token/auth-token-demo'),
    notes: () => import('./auth-token/notes.md'),
    exercises: () => import('./auth-token/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/auth-token/auth-interceptor.ts`, `${FOLDER}/auth-token/auth-store.ts`],
  },
  logging: {
    component: () => import('./logging/logging-demo'),
    notes: () => import('./logging/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/logging/logging-interceptor.ts`],
  },
  loader: {
    component: () => import('./loader/loader-demo'),
    notes: () => import('./loader/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/loader/loader.ts`, `${FOLDER}/loader/loader-panel.ts`],
  },
  'error-handling': {
    component: () => import('./error-handling/error-handling-demo'),
    notes: () => import('./error-handling/notes.md'),
    exercises: () => import('./error-handling/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/error-handling/error-interceptor.ts`],
  },
  retry: {
    component: () => import('./retry/retry-demo'),
    notes: () => import('./retry/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/retry/retry-interceptor.ts`],
  },
  caching: {
    component: () => import('./caching/caching-demo'),
    notes: () => import('./caching/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/caching/cache-interceptor.ts`],
  },
  'skip-context': {
    component: () => import('./skip-context/skip-context-demo'),
    notes: () => import('./skip-context/notes.md'),
    exercises: () => import('./skip-context/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/skip-context/context-tokens.ts`],
  },
  'execution-order': {
    component: () => import('./execution-order/execution-order-demo'),
    notes: () => import('./execution-order/notes.md'),
    exercises: () => import('./execution-order/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/execution-order/tracers.ts`],
  },
  'refresh-token': {
    component: () => import('./refresh-token/refresh-token-demo'),
    notes: () => import('./refresh-token/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/refresh-token/refresh-interceptor.ts`,
      `${FOLDER}/refresh-token/auth-session.ts`,
      `${FOLDER}/refresh-token/refresh-panel.ts`,
    ],
  },
  'class-interceptors': {
    component: () => import('./class-interceptors/class-interceptors-demo'),
    notes: () => import('./class-interceptors/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/class-interceptors/class-auth-interceptor.ts`],
  },
} satisfies TopicContent;
