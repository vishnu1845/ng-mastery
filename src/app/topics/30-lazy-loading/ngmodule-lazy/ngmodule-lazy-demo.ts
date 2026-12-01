import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage } from '../../28-routing-basics/_shared/sandbox-pages';
import { AdminModule, BrokenAdminModule } from './admin-module';

/** Opens /admin in a test app whose admin area comes from `load`. */
function openAdmin(load: Routes[number]['loadChildren']): Promise<string> {
  return inSandbox(
    [
      { path: '', component: HomePage },
      { path: 'admin', loadChildren: load },
    ],
    async (box) => {
      await box.go('/admin');
      return `URL ${box.router.url}, shows "${box.host.textContent}"`;
    },
  );
}

/** Lazy NgModules with RouterModule.forChild(), next to the standalone way. */
@Component({
  imports: [CaseList],
  selector: 'app-ngmodule-lazy-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './ngmodule-lazy-demo.html',
})
export default class NgmoduleLazyDemo {
  protected readonly cases: Case[] = [
    {
      code: "// NgModule with RouterModule.forChild(routes)\nloadChildren: () => import('./admin.module').then((m) => m.AdminModule)",
      run: () => openAdmin(() => Promise.resolve(AdminModule)),
    },
    {
      code: "// NgModule with RouterModule.forRoot(routes)  ❌\nloadChildren: () => import('./admin.module').then((m) => m.BrokenAdminModule)",
      run: () => openAdmin(() => Promise.resolve(BrokenAdminModule)),
    },
    {
      code: "// standalone: a routes file\nloadChildren: () => import('./admin.routes')",
      run: () => openAdmin(() => Promise.resolve([{ path: '', component: HomePage }])),
    },
  ];
}
