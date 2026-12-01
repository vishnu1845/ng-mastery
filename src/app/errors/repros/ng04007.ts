import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Page, withRouter } from './router-app';
import { ReproPair } from './repro';

const adminRoutes = [{ path: '', component: Page }];

// BROKEN: a lazy module with forRoot
@NgModule({ imports: [RouterModule.forRoot(adminRoutes)] })
class RootInLazyModule {}

// FIXED: forChild
@NgModule({ imports: [RouterModule.forChild(adminRoutes)] })
class ChildModule {}

const openAdmin = (module: unknown) =>
  withRouter(
    [{ path: 'admin', loadChildren: () => Promise.resolve(module as typeof ChildModule) }],
    '/admin',
  );

export default [
  { broken: () => openAdmin(RootInLazyModule), fixed: () => openAdmin(ChildModule) },
] satisfies ReproPair[];
