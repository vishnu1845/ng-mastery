import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/48-i18n';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  localize: {
    component: () => import('./localize/localize-demo'),
    notes: () => import('./localize/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/localize/ramen-menu.ts`],
  },
  'locale-pipes': {
    component: () => import('./locale-pipes/locale-pipes-demo'),
    notes: () => import('./locale-pipes/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/locale-pipes/receipt.ts`, `${FOLDER}/locale-pipes/locales.ts`],
  },
  'runtime-translation': {
    component: () => import('./runtime-translation/runtime-translation-demo'),
    notes: () => import('./runtime-translation/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/runtime-translation/order-card.ts`,
      `${FOLDER}/runtime-translation/languages.ts`,
    ],
  },
  rtl: {
    component: () => import('./rtl/rtl-demo'),
    notes: () => import('./rtl/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/rtl/direction-card.ts`],
  },
} satisfies TopicContent;
