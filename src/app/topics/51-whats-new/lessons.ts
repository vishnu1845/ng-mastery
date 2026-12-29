import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/51-whats-new';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'version-timeline': {
    component: () => import('./version-timeline/version-timeline-demo'),
    notes: () => import('./version-timeline/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/version-timeline/version-timeline.ts`,
      'src/app/topics/01-introduction/release-cycle/releases.ts',
      'scripts/whatsnew-facts.mjs',
    ],
  },
  migrations: {
    component: () => import('./migrations/migrations-demo'),
    notes: () => import('./migrations/notes.md'),
    exercises: () => import('./migrations/exercises.md'),
    factsTested: true,
    files: ['scripts/whatsnew-facts.mjs', `${FOLDER}/_shared/before-after.ts`],
  },
  'upgrade-old-app': {
    component: () => import('./upgrade-old-app/upgrade-old-app-demo'),
    notes: () => import('./upgrade-old-app/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/upgrade-old-app/upgrade-planner.ts`, 'scripts/whatsnew-facts.mjs'],
  },
  'standalone-migration': {
    component: () => import('./standalone-migration/standalone-migration-demo'),
    notes: () => import('./standalone-migration/notes.md'),
    factsTested: true,
    files: ['scripts/whatsnew-facts.mjs', `${FOLDER}/_shared/before-after.ts`],
  },
  'zoneless-migration': {
    component: () => import('./zoneless-migration/zoneless-migration-demo'),
    notes: () => import('./zoneless-migration/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/zoneless-migration/order-bell.ts`,
      'src/app/topics/36-change-detection/_shared/zone-app.ts',
    ],
  },
  'ai-tooling': {
    component: () => import('./ai-tooling/ai-tooling-demo'),
    notes: () => import('./ai-tooling/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/ai-tooling/ai-config-viewer.ts`, 'scripts/whatsnew-facts.mjs'],
  },
} satisfies TopicContent;
