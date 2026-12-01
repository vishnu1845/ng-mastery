import { Component, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// THE OLD WAY: a feature NgModule with its own routes, for loadChildren

@Component({ selector: 'app-module-page', template: '<p>Admin page (from a module)</p>' })
class ModulePage {}

const routes: Routes = [{ path: '', component: ModulePage }];

/** ✅ forChild: adds routes, no new Router. */
@NgModule({ imports: [RouterModule.forChild(routes)] })
export class AdminModule {}

/** ❌ forRoot in a lazy module: a second Router. */
@NgModule({ imports: [RouterModule.forRoot(routes)] })
export class BrokenAdminModule {}
