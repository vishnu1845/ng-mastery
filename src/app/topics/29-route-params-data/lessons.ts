import { TopicContent } from '@core/models/topic.model';
import { DemoPage } from '../28-routing-basics/_shared/demo-page';
import { ProfileTab, PostsTab, UserShell } from './_shared/user-tabs';
import { ProductView } from './input-binding/product-view';
import { UserCard, UserPost } from './path-params/user-card';
import { ProductList } from './query-params/product-list';
import { OrderPage } from './route-data-state/order-page';
import { UserProfile } from './snapshot-vs-observable/user-profile';
import { ProductSearch } from './url-state/product-search';

const FOLDER = 'src/app/topics/29-route-params-data';
const page = (name: string) => ({ component: DemoPage, data: { page: name } });

/** users/:id with two tabs, shared by the last lessons. */
const userTabs = [
  {
    path: 'users/:id',
    component: UserShell,
    children: [
      { path: 'profile', component: ProfileTab },
      { path: 'posts', component: PostsTab },
    ],
  },
];

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'path-params': {
    component: () => import('./path-params/path-params-demo'),
    notes: () => import('./path-params/notes.md'),
    exercises: () => import('./path-params/exercises.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Pick a user') },
      { path: 'users/:id', component: UserCard },
      { path: 'users/:id/posts/:postId', component: UserPost },
    ],
    files: [`${FOLDER}/path-params/user-card.ts`, `${FOLDER}/lessons.ts`],
  },
  'query-params': {
    component: () => import('./query-params/query-params-demo'),
    notes: () => import('./query-params/notes.md'),
    exercises: () => import('./query-params/exercises.md'),
    factsTested: true,
    children: [{ path: '', component: ProductList }],
    files: [`${FOLDER}/query-params/product-list.ts`],
  },
  'snapshot-vs-observable': {
    component: () => import('./snapshot-vs-observable/snapshot-vs-observable-demo'),
    notes: () => import('./snapshot-vs-observable/notes.md'),
    exercises: () => import('./snapshot-vs-observable/exercises.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Pick a user') },
      { path: 'users/:id', component: UserProfile },
    ],
    files: [`${FOLDER}/snapshot-vs-observable/user-profile.ts`],
  },
  'input-binding': {
    component: () => import('./input-binding/input-binding-demo'),
    notes: () => import('./input-binding/notes.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Pick a product') },
      { path: 'products/:id', component: ProductView, data: { heading: 'Product details' } },
    ],
    files: [`${FOLDER}/input-binding/product-view.ts`, 'src/app/app.config.ts'],
  },
  'route-data-state': {
    component: () => import('./route-data-state/route-data-state-demo'),
    notes: () => import('./route-data-state/notes.md'),
    factsTested: true,
    children: [
      { path: '', component: DemoPage, data: { page: 'Shop', breadcrumb: 'Shop' } },
      {
        path: 'orders',
        data: { breadcrumb: 'Orders' },
        children: [{ path: ':id', component: OrderPage, data: { breadcrumb: 'Order' } }],
      },
    ],
    files: [
      `${FOLDER}/route-data-state/order-page.ts`,
      `${FOLDER}/route-data-state/breadcrumbs.ts`,
    ],
  },
  'relative-navigation': {
    component: () => import('./relative-navigation/relative-navigation-demo'),
    notes: () => import('./relative-navigation/notes.md'),
    factsTested: true,
    children: [
      { path: '', ...page('Start') },
      ...userTabs,
      { path: '**', ...page('No such page') },
    ],
    files: [`${FOLDER}/_shared/user-tabs.ts`],
  },
  'params-inheritance': {
    component: () => import('./params-inheritance/params-inheritance-demo'),
    notes: () => import('./params-inheritance/notes.md'),
    factsTested: true,
    children: [{ path: '', ...page('Start') }, ...userTabs],
    files: [`${FOLDER}/_shared/user-tabs.ts`],
  },
  'url-state': {
    component: () => import('./url-state/url-state-demo'),
    notes: () => import('./url-state/notes.md'),
    factsTested: true,
    children: [{ path: '', component: ProductSearch }],
    files: [`${FOLDER}/url-state/product-search.ts`, `${FOLDER}/url-state/product-search.html`],
  },
} satisfies TopicContent;
