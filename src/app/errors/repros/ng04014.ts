import { Page, withRouter } from './router-app';
import { ReproPair } from './repro';

// BROKEN: an empty-path redirect without pathMatch
const noPathMatch = () =>
  withRouter([
    { path: '', redirectTo: 'home' },
    { path: 'home', component: Page },
  ]);

// FIXED: pathMatch 'full'
const fullMatch = () =>
  withRouter([
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    { path: 'home', component: Page },
  ]);

export default [{ broken: noPathMatch, fixed: fullMatch }] satisfies ReproPair[];
