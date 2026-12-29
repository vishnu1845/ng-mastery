import { inject } from '@angular/core';
import { TopicContent } from '@core/models/topic.model';
import { DemoPage } from '../28-routing-basics/_shared/demo-page';
import { DemoRole } from './can-match/demo-role';
import { CartCheckout, CartItems } from './route-providers/cart-pages';
import { CartStore } from './route-providers/cart-store';
import { EagerPage } from './why-lazy/eager-page';

const FOLDER = 'src/app/topics/30-lazy-loading';
const home = { path: '', component: DemoPage, data: { page: 'Home' } };

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'why-lazy': {
    component: () => import('./why-lazy/why-lazy-demo'),
    notes: () => import('./why-lazy/notes.md'),
    factsTested: true,
    children: [
      home,
      { path: 'eager', component: EagerPage },
      { path: 'lazy', loadComponent: () => import('./why-lazy/lazy-page') },
    ],
    files: [`${FOLDER}/lessons.ts`, `${FOLDER}/_shared/chunk-meter.ts`],
  },
  'load-component': {
    component: () => import('./load-component/load-component-demo'),
    notes: () => import('./load-component/notes.md'),
    exercises: () => import('./load-component/exercises.md'),
    factsTested: true,
    children: [
      home,
      { path: 'reports', loadComponent: () => import('./load-component/reports-page') },
      {
        path: 'settings',
        loadComponent: () => import('./load-component/settings-page').then((m) => m.SettingsPage),
      },
    ],
    files: [
      `${FOLDER}/load-component/reports-page.ts`,
      `${FOLDER}/load-component/settings-page.ts`,
    ],
  },
  'load-children': {
    component: () => import('./load-children/load-children-demo'),
    notes: () => import('./load-children/notes.md'),
    factsTested: true,
    children: [home, { path: 'admin', loadChildren: () => import('./load-children/admin.routes') }],
    files: [`${FOLDER}/load-children/admin.routes.ts`],
  },
  'route-providers': {
    component: () => import('./route-providers/route-providers-demo'),
    notes: () => import('./route-providers/notes.md'),
    factsTested: true,
    children: [
      home,
      {
        path: 'cart',
        providers: [CartStore],
        children: [
          { path: '', component: CartItems },
          { path: 'checkout', component: CartCheckout },
        ],
      },
    ],
    files: [`${FOLDER}/route-providers/cart-store.ts`, `${FOLDER}/route-providers/cart-pages.ts`],
  },
  preloading: {
    component: () => import('./preloading/preloading-demo'),
    notes: () => import('./preloading/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/_shared/loaders.ts`],
  },
  'can-match': {
    component: () => import('./can-match/can-match-demo'),
    notes: () => import('./can-match/notes.md'),
    factsTested: true,
    children: [
      home,
      {
        path: 'dashboard',
        canMatch: [() => inject(DemoRole).admin()],
        loadComponent: () => import('./can-match/admin-dashboard'),
      },
      { path: 'dashboard', loadComponent: () => import('./can-match/user-dashboard') },
      {
        path: 'secret',
        canActivate: [() => false],
        loadComponent: () => import('./can-match/secret-page'),
      },
      {
        path: 'hidden',
        canMatch: [() => false],
        loadComponent: () => import('./can-match/hidden-page'),
      },
      { path: '**', component: DemoPage, data: { page: 'No such page' } },
    ],
  },
  chunks: {
    component: () => import('./chunks/chunks-demo'),
    notes: () => import('./chunks/notes.md'),
    factsTested: true,
    children: [
      home,
      { path: 'separate', loadComponent: () => import('./chunks/separate-page') },
      { path: 'also-static', loadComponent: () => import('./chunks/static-page') },
      { path: 'shared-a', loadComponent: () => import('./chunks/shared-a-page') },
      { path: 'shared-b', loadComponent: () => import('./chunks/shared-b-page') },
    ],
    files: [`${FOLDER}/chunks/price-table.ts`, `${FOLDER}/chunks/shared-a-page.ts`],
  },
  'ngmodule-lazy': {
    component: () => import('./ngmodule-lazy/ngmodule-lazy-demo'),
    notes: () => import('./ngmodule-lazy/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/ngmodule-lazy/admin-module.ts`],
  },
  'route-reuse': {
    component: () => import('./route-reuse/route-reuse-demo'),
    notes: () => import('./route-reuse/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/route-reuse/keep-alive-strategy.ts`],
  },
} satisfies TopicContent;
