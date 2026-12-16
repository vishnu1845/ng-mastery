import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/50-architecture';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'this-repo-structure': {
    component: () => import('./this-repo-structure/this-repo-structure-demo'),
    notes: () => import('./this-repo-structure/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/this-repo-structure/app-map.ts`,
      'src/app/app.routes.ts',
      'src/app/layout/topic-shell/topic-routes.ts',
    ],
  },
  'smart-vs-dumb': {
    component: () => import('./smart-vs-dumb/smart-vs-dumb-demo'),
    notes: () => import('./smart-vs-dumb/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/smart-vs-dumb/orders-page.ts`, `${FOLDER}/smart-vs-dumb/order-row.ts`],
  },
  'style-guide': {
    component: () => import('./style-guide/style-guide-demo'),
    notes: () => import('./style-guide/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/_shared/generate-viewer.ts`,
      `${FOLDER}/_shared/schematics.ts`,
      'scripts/schematics-facts.mjs',
    ],
  },
  'ngmodule-structure': {
    component: () => import('./ngmodule-structure/ngmodule-structure-demo'),
    notes: () => import('./ngmodule-structure/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/ngmodule-structure/core.module.ts`,
      `${FOLDER}/ngmodule-structure/shared.module.ts`,
      `${FOLDER}/ngmodule-structure/orders.module.ts`,
    ],
  },
  'aliases-barrels': {
    component: () => import('./aliases-barrels/aliases-barrels-demo'),
    notes: () => import('./aliases-barrels/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/aliases-barrels/menu/index.ts`,
      `${FOLDER}/aliases-barrels/menu/kitchen.ts`,
      `${FOLDER}/aliases-barrels/cycle/index.ts`,
      `${FOLDER}/aliases-barrels/cycle/broth.ts`,
      'tsconfig.json',
    ],
  },
  'reusable-components': {
    component: () => import('./reusable-components/reusable-components-demo'),
    notes: () => import('./reusable-components/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/reusable-components/ui-panel.ts`,
      `${FOLDER}/reusable-components/ui-list.ts`,
    ],
  },
  'libraries-monorepo': {
    component: () => import('./libraries-monorepo/libraries-monorepo-demo'),
    notes: () => import('./libraries-monorepo/notes.md'),
    factsTested: true,
    files: ['scripts/schematics-facts.mjs', `${FOLDER}/_shared/generate-viewer.ts`],
  },
  'micro-frontends': {
    component: () => import('./micro-frontends/micro-frontends-demo'),
    notes: () => import('./micro-frontends/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/_lab/remote-menu.ts`,
      `${FOLDER}/micro-frontends/menu-host.ts`,
      'scripts/build-testing-lab.mjs',
    ],
  },
  'code-quality': {
    component: () => import('./code-quality/code-quality-demo'),
    notes: () => import('./code-quality/notes.md'),
    factsTested: true,
    files: [
      'scripts/quality-facts.mjs',
      'eslint.config.js',
      '.prettierrc',
      'tsconfig.json',
      `${FOLDER}/code-quality/quality-viewer.ts`,
    ],
  },
} satisfies TopicContent;
