import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/52-scenarios';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'crud-app': {
    component: () => import('./crud-app/crud-app-demo'),
    notes: () => import('./crud-app/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/crud-app/todo-crud.ts`,
      `${FOLDER}/crud-app/todo-api.ts`,
      `${FOLDER}/_shared/scenario-api.ts`,
    ],
  },
  'search-debounce': {
    component: () => import('./search-debounce/search-debounce-demo'),
    notes: () => import('./search-debounce/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/search-debounce/user-search.ts`],
  },
  'pagination-infinite': {
    component: () => import('./pagination-infinite/pagination-infinite-demo'),
    notes: () => import('./pagination-infinite/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/pagination-infinite/product-pages.ts`,
      `${FOLDER}/pagination-infinite/infinite-products.ts`,
    ],
  },
  'login-flow': {
    component: () => import('./login-flow/login-flow-demo'),
    notes: () => import('./login-flow/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/login-flow/auth-store.ts`,
      `${FOLDER}/login-flow/auth-interceptor.ts`,
      `${FOLDER}/login-flow/auth-pages.ts`,
    ],
  },
  'role-based-ui': {
    component: () => import('./role-based-ui/role-based-ui-demo'),
    notes: () => import('./role-based-ui/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/role-based-ui/current-user.ts`,
      `${FOLDER}/role-based-ui/can.ts`,
      `${FOLDER}/role-based-ui/post-actions.ts`,
    ],
  },
  'dynamic-form': {
    component: () => import('./dynamic-form/dynamic-form-demo'),
    notes: () => import('./dynamic-form/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/dynamic-form/form-config.ts`, `${FOLDER}/dynamic-form/dynamic-form.ts`],
  },
  'shopping-cart': {
    component: () => import('./shopping-cart/shopping-cart-demo'),
    notes: () => import('./shopping-cart/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/shopping-cart/cart-store.ts`, `${FOLDER}/shopping-cart/shop-cart.ts`],
  },
  'file-upload': {
    component: () => import('./file-upload/file-upload-demo'),
    notes: () => import('./file-upload/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/file-upload/file-uploader.ts`],
  },
  'parallel-dashboard': {
    component: () => import('./parallel-dashboard/parallel-dashboard-demo'),
    notes: () => import('./parallel-dashboard/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/parallel-dashboard/dashboard.ts`],
  },
  polling: {
    component: () => import('./polling/polling-demo'),
    notes: () => import('./polling/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/polling/stock-watcher.ts`],
  },
  'unsaved-changes': {
    component: () => import('./unsaved-changes/unsaved-changes-demo'),
    notes: () => import('./unsaved-changes/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/unsaved-changes/unsaved-changes-guard.ts`,
      `${FOLDER}/unsaved-changes/profile-editor.ts`,
    ],
  },
  'global-loader': {
    component: () => import('./global-loader/global-loader-demo'),
    notes: () => import('./global-loader/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/global-loader/loading.ts`],
  },
  'data-table': {
    component: () => import('./data-table/data-table-demo'),
    notes: () => import('./data-table/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/data-table/user-table.ts`],
  },
  'multi-step-form': {
    component: () => import('./multi-step-form/multi-step-form-demo'),
    notes: () => import('./multi-step-form/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/multi-step-form/signup-wizard.ts`],
  },
  'optimistic-update': {
    component: () => import('./optimistic-update/optimistic-update-demo'),
    notes: () => import('./optimistic-update/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/optimistic-update/optimistic-todos.ts`],
  },
  'websocket-live': {
    component: () => import('./websocket-live/websocket-live-demo'),
    notes: () => import('./websocket-live/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/websocket-live/price-feed.ts`,
      `${FOLDER}/websocket-live/live-prices.ts`,
      `${FOLDER}/websocket-live/fake-price-server.ts`,
    ],
  },
} satisfies TopicContent;
