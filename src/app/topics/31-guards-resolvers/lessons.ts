import { inject } from '@angular/core';
import { TopicContent } from '@core/models/topic.model';
import { DemoPage } from '../28-routing-basics/_shared/demo-page';
import { adminChildGuard, adminEntryGuard } from './can-activate-child/admin-guards';
import { AdminShell } from './can-activate-child/admin-shell';
import { authGuard, roleGuard } from './can-activate/auth-guards';
import { LoginPage } from './can-activate/login-page';
import { EditorPage, unsavedChangesGuard } from './can-deactivate/editor-page';
import { FeatureFlags } from './can-match/feature-flags';
import { LiveUser, ResolvedUser, userResolver } from './resolvers/user-pages';

const FOLDER = 'src/app/topics/31-guards-resolvers';
const page = (name: string) => ({ component: DemoPage, data: { page: name } });

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'can-activate': {
    component: () => import('./can-activate/can-activate-demo'),
    notes: () => import('./can-activate/notes.md'),
    exercises: () => import('./can-activate/exercises.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      { path: 'login', component: LoginPage },
      { path: 'forbidden', ...page('Forbidden: admins only') },
      { path: 'account', ...page('Account'), canActivate: [authGuard] },
      {
        path: 'admin',
        ...page('Admin'),
        canActivate: [authGuard, roleGuard],
        data: { page: 'Admin', roles: ['admin'] },
      },
    ],
    files: [`${FOLDER}/can-activate/auth-guards.ts`, `${FOLDER}/can-activate/login-page.ts`],
  },
  'return-types': {
    component: () => import('./return-types/return-types-demo'),
    notes: () => import('./return-types/notes.md'),
    exercises: () => import('./return-types/exercises.md'),
    factsTested: true,
  },
  'can-activate-child': {
    component: () => import('./can-activate-child/can-activate-child-demo'),
    notes: () => import('./can-activate-child/notes.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      {
        path: 'admin',
        component: AdminShell,
        canActivate: [adminEntryGuard],
        canActivateChild: [adminChildGuard],
        children: [
          { path: 'users', ...page('Users') },
          { path: 'settings', ...page('Settings') },
          { path: 'audit', ...page('Audit log') },
        ],
      },
    ],
    files: [`${FOLDER}/can-activate-child/admin-guards.ts`],
  },
  'can-deactivate': {
    component: () => import('./can-deactivate/can-deactivate-demo'),
    notes: () => import('./can-deactivate/notes.md'),
    exercises: () => import('./can-deactivate/exercises.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      { path: 'editor', component: EditorPage, canDeactivate: [unsavedChangesGuard] },
    ],
    files: [
      `${FOLDER}/can-deactivate/editor-page.ts`,
      `${FOLDER}/can-deactivate/confirm-dialog.ts`,
    ],
  },
  'can-match': {
    component: () => import('./can-match/can-match-demo'),
    notes: () => import('./can-match/notes.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      {
        path: 'checkout',
        canMatch: [() => inject(FeatureFlags).newCheckout()],
        loadComponent: () => import('./can-match/new-checkout'),
      },
      { path: 'checkout', loadComponent: () => import('./can-match/old-checkout') },
    ],
  },
  order: {
    component: () => import('./order/order-demo'),
    notes: () => import('./order/notes.md'),
    exercises: () => import('./order/exercises.md'),
    factsTested: true,
  },
  resolvers: {
    component: () => import('./resolvers/resolvers-demo'),
    notes: () => import('./resolvers/notes.md'),
    exercises: () => import('./resolvers/exercises.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      { path: 'users/:id', component: ResolvedUser, resolve: { user: userResolver } },
      { path: 'live/:id', component: LiveUser },
      { path: 'not-found', ...page('No such user') },
    ],
    files: [`${FOLDER}/resolvers/user-pages.ts`],
  },
  'run-guards-resolvers': {
    component: () => import('./run-guards-resolvers/run-guards-resolvers-demo'),
    notes: () => import('./run-guards-resolvers/notes.md'),
    factsTested: true,
  },
  'route-resources': {
    component: () => import('./route-resources/route-resources-demo'),
    notes: () => import('./route-resources/notes.md'),
    factsTested: true,
  },
} satisfies TopicContent;
