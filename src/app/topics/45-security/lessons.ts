import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/45-security';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'xss-sanitization': {
    component: () => import('./xss-sanitization/xss-sanitization-demo'),
    notes: () => import('./xss-sanitization/notes.md'),
    exercises: () => import('./xss-sanitization/exercises.md'),
    files: [`${FOLDER}/xss-sanitization/comment-preview.ts`, `${FOLDER}/_shared/attack.ts`],
    factsTested: true,
  },
  'dom-sanitizer': {
    component: () => import('./dom-sanitizer/dom-sanitizer-demo'),
    notes: () => import('./dom-sanitizer/notes.md'),
    files: [`${FOLDER}/dom-sanitizer/video-embed.ts`, `${FOLDER}/dom-sanitizer/trust-tests.ts`],
    factsTested: true,
  },
  xsrf: {
    component: () => import('./xsrf/xsrf-demo'),
    notes: () => import('./xsrf/notes.md'),
    files: [`${FOLDER}/xsrf/bank-api.ts`, 'src/demo-session.ts'],
    factsTested: true,
  },
  'jwt-storage': {
    component: () => import('./jwt-storage/jwt-storage-demo'),
    notes: () => import('./jwt-storage/notes.md'),
    files: [
      `${FOLDER}/jwt-storage/session-api.ts`,
      `${FOLDER}/jwt-storage/jwt.ts`,
      'src/demo-session.ts',
    ],
    factsTested: true,
  },
  'csp-trusted-types': {
    component: () => import('./csp-trusted-types/csp-trusted-types-demo'),
    notes: () => import('./csp-trusted-types/notes.md'),
    files: [`${FOLDER}/csp-trusted-types/csp-frame.ts`],
    factsTested: true,
  },
  'guards-not-security': {
    component: () => import('./guards-not-security/guards-not-security-demo'),
    notes: () => import('./guards-not-security/notes.md'),
    exercises: () => import('./guards-not-security/exercises.md'),
    files: [
      `${FOLDER}/guards-not-security/payroll-routes.ts`,
      `${FOLDER}/guards-not-security/payroll-page.ts`,
    ],
    factsTested: true,
  },
  'no-secrets': {
    component: () => import('./no-secrets/no-secrets-demo'),
    notes: () => import('./no-secrets/notes.md'),
    files: [
      `${FOLDER}/no-secrets/maps-config.ts`,
      `${FOLDER}/no-secrets/forecast-api.ts`,
      `${FOLDER}/no-secrets/search-js.ts`,
      'src/demo-session.ts',
    ],
    factsTested: true,
  },
} satisfies TopicContent;
