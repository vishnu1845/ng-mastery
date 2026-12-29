import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { TopicContent } from '@core/models/topic.model';
import { DemoPage } from './_shared/demo-page';
import { ProductsShell } from './child-routes/products-shell';
import { messageTitle } from './route-title/route-title-demo';

const FOLDER = 'src/app/topics/28-routing-basics';
const page = (name: string) => ({ component: DemoPage, data: { page: name } });

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'outlet-and-links': {
    component: () => import('./outlet-and-links/outlet-and-links-demo'),
    notes: () => import('./outlet-and-links/notes.md'),
    exercises: () => import('./outlet-and-links/exercises.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      { path: 'products', ...page('Products') },
      { path: 'about', ...page('About') },
    ],
    files: [
      `${FOLDER}/lessons.ts`,
      `${FOLDER}/_shared/demo-page.ts`,
      `${FOLDER}/_shared/mini-browser.ts`,
      `${FOLDER}/_shared/sandbox.ts`,
    ],
  },
  'active-links': {
    component: () => import('./active-links/active-links-demo'),
    notes: () => import('./active-links/notes.md'),
    exercises: () => import('./active-links/exercises.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      { path: 'products', ...page('Products') },
      { path: 'products/:id', ...page('Product') },
    ],
  },
  navigate: {
    component: () => import('./navigate/navigate-demo'),
    notes: () => import('./navigate/notes.md'),
    exercises: () => import('./navigate/exercises.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      { path: 'products', ...page('Products') },
      { path: 'products/:id', ...page('Product') },
      { path: 'about', ...page('About') },
    ],
  },
  'redirects-404': {
    component: () => import('./redirects-404/redirects-404-demo'),
    notes: () => import('./redirects-404/notes.md'),
    exercises: () => import('./redirects-404/exercises.md'),
    factsTested: true,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', ...page('Home') },
      { path: 'shop', ...page('Shop') },
      { path: 'old-shop', redirectTo: 'shop' },
      {
        path: 'sale/:id',
        redirectTo: ({ params }) => `/routing-basics/redirects-404/shop?item=${params['id']}`,
      },
      { path: '**', ...page('Page not found') },
    ],
  },
  'child-routes': {
    component: () => import('./child-routes/child-routes-demo'),
    notes: () => import('./child-routes/notes.md'),
    exercises: () => import('./child-routes/exercises.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      {
        path: 'products',
        component: ProductsShell,
        children: [
          { path: '', ...page('Pick a product') },
          { path: ':id', ...page('Product') },
        ],
      },
    ],
    files: [`${FOLDER}/child-routes/products-shell.ts`],
  },
  'named-outlets': {
    component: () => import('./named-outlets/named-outlets-demo'),
    notes: () => import('./named-outlets/notes.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Inbox') },
      { path: 'sent', ...page('Sent') },
      { path: 'help', outlet: 'panel', ...page('Help') },
      { path: 'chat', outlet: 'panel', ...page('Chat') },
    ],
  },
  'route-title': {
    component: () => import('./route-title/route-title-demo'),
    notes: () => import('./route-title/notes.md'),
    factsTested: true,
    children: [
      { path: '', title: 'Inbox', ...page('Inbox') },
      { path: 'sent', title: 'Sent mail', ...page('Sent') },
      { path: 'drafts', ...page('Drafts') },
      { path: 'message/:id', title: messageTitle, ...page('Message') },
    ],
  },
  'router-events': {
    component: () => import('./router-events/router-events-demo'),
    notes: () => import('./router-events/notes.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Home') },
      { path: 'fast', ...page('Fast') },
      { path: 'lazy', loadChildren: () => import('./router-events/lazy.routes') },
      {
        path: 'slow',
        ...page('Slow'),
        resolve: { data: () => new Promise((done) => setTimeout(() => done(true), 600)) },
      },
      { path: 'blocked', ...page('Secret'), canActivate: [() => false] },
      {
        path: 'moved',
        ...page('Old'),
        canActivate: [() => inject(Router).parseUrl('/routing-basics/router-events/fast')],
      },
    ],
    files: [`${FOLDER}/router-events/lazy.routes.ts`],
  },
  'location-strategies': {
    component: () => import('./location-strategies/location-strategies-demo'),
    notes: () => import('./location-strategies/notes.md'),
    factsTested: true,
    files: ['src/index.html', `${FOLDER}/_shared/sandbox.ts`],
  },
  'scroll-fragments': {
    component: () => import('./scroll-fragments/scroll-fragments-demo'),
    notes: () => import('./scroll-fragments/notes.md'),
    factsTested: true,
    children: [{ path: 'next', ...page('Next page') }],
    files: ['src/app/app.config.ts'],
  },
} satisfies TopicContent;
