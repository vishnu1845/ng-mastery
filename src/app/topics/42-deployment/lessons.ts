import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/42-deployment';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'build-configs': {
    component: () => import('./build-configs/build-configs-demo'),
    notes: () => import('./build-configs/notes.md'),
    files: [
      `${FOLDER}/build-configs/environment.ts`,
      `${FOLDER}/build-configs/environment.development.ts`,
      'angular.json',
    ],
    factsTested: true,
  },
  'runtime-config': {
    component: () => import('./runtime-config/runtime-config-demo'),
    notes: () => import('./runtime-config/notes.md'),
    files: [`${FOLDER}/runtime-config/app-config.ts`],
    factsTested: true,
  },
  'base-href': {
    component: () => import('./base-href/base-href-demo'),
    notes: () => import('./base-href/notes.md'),
    files: [`${FOLDER}/base-href/shop-links.ts`, 'src/index.html'],
    factsTested: true,
  },
  'hosting-spa-fallback': {
    component: () => import('./hosting-spa-fallback/hosting-spa-fallback-demo'),
    notes: () => import('./hosting-spa-fallback/notes.md'),
    files: [`${FOLDER}/hosting-spa-fallback/static-host.ts`, 'src/server.ts'],
    factsTested: true,
  },
  'ci-cd': {
    component: () => import('./ci-cd/ci-cd-demo'),
    notes: () => import('./ci-cd/notes.md'),
    files: ['.github/workflows/ci.yml', 'package.json'],
    factsTested: true,
  },
  'pwa-service-worker': {
    component: () => import('./pwa-service-worker/pwa-service-worker-demo'),
    notes: () => import('./pwa-service-worker/notes.md'),
    files: [`${FOLDER}/pwa-service-worker/ngsw-config.ts`],
    factsTested: true,
  },
} satisfies TopicContent;
