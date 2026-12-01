import { Routes } from '@angular/router';
import { DemoPage } from '../_shared/demo-page';

/** Loaded the first time someone opens "lazy". */
export default [{ path: '', component: DemoPage, data: { page: 'Lazy' } }] satisfies Routes;
