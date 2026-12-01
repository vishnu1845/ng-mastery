import { Page, withRouter } from './router-app';
import { ReproPair } from './repro';

// BROKEN: two redirects that point at each other
const loop = () =>
  withRouter(
    [
      { path: 'a', redirectTo: '/b' },
      { path: 'b', redirectTo: '/a' },
      { path: '**', component: Page },
    ],
    '/a',
  );

// FIXED: both end at a page
const endsAtPage = () =>
  withRouter(
    [
      { path: 'a', redirectTo: '/c' },
      { path: 'b', redirectTo: '/c' },
      { path: 'c', component: Page },
      { path: '**', component: Page },
    ],
    '/a',
  );

export default [{ broken: loop, fixed: endsAtPage }] satisfies ReproPair[];
