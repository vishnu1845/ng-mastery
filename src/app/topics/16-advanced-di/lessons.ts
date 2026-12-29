import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/16-advanced-di';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'injector-tree': {
    component: () => import('./injector-tree/injector-tree-demo'),
    notes: () => import('./injector-tree/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/injector-tree/theme-tree.ts`],
  },
  'provider-types': {
    component: () => import('./provider-types/provider-types-demo'),
    notes: () => import('./provider-types/notes.md'),
    exercises: () => import('./provider-types/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/provider-types/loggers.ts`],
  },
  'injection-token': {
    component: () => import('./injection-token/injection-token-demo'),
    notes: () => import('./injection-token/notes.md'),
    exercises: () => import('./injection-token/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/injection-token/tokens.ts`],
  },
  'multi-providers': {
    component: () => import('./multi-providers/multi-providers-demo'),
    notes: () => import('./multi-providers/notes.md'),
    exercises: () => import('./multi-providers/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/multi-providers/trackers.ts`],
  },
  'provide-functions': {
    component: () => import('./provide-functions/provide-functions-demo'),
    notes: () => import('./provide-functions/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/provide-functions/toasts.ts`],
  },
  'resolution-modifiers': {
    component: () => import('./resolution-modifiers/resolution-modifiers-demo'),
    notes: () => import('./resolution-modifiers/notes.md'),
    exercises: () => import('./resolution-modifiers/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/resolution-modifiers/modifier-tree.ts`],
  },
  'view-providers': {
    component: () => import('./view-providers/view-providers-demo'),
    notes: () => import('./view-providers/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/view-providers/cards.ts`],
  },
  'injection-context': {
    component: () => import('./injection-context/injection-context-demo'),
    notes: () => import('./injection-context/notes.md'),
    exercises: () => import('./injection-context/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/injection-context/clock.ts`],
  },
} satisfies TopicContent;
