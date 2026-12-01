import { Page, withRouter } from './router-app';
import { ReproPair } from './repro';

// BROKEN: no route matches /shop
const noMatch = () => withRouter([{ path: 'home', component: Page }], '/shop');

// FIXED: a wildcard route, last
const withWildcard = () =>
  withRouter(
    [
      { path: 'home', component: Page },
      { path: '**', component: Page },
    ],
    '/shop',
  );

export default [{ broken: noMatch, fixed: withWildcard }] satisfies ReproPair[];
