import { Component, inject } from '@angular/core';
import { PreloadAllModules, RouterLink, RouterOutlet, withPreloading } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { ChunkMeter } from '../_shared/chunk-meter';
import { lazyRoutes, settle } from '../_shared/loaders';
import { DemoRole } from './demo-role';

/** Opens /admin in a test app with this guard on it, and says whether the loader ran. */
function guarded(
  path: 'admin' | 'reports',
  guard: 'canActivate' | 'canMatch',
  preload = false,
): Promise<string> {
  const loaded: string[] = [];
  const routes = [
    ...lazyRoutes(loaded, { [path]: { [guard]: [() => false] } }),
    { path: '**', redirectTo: '' },
  ];
  return inSandbox(
    routes,
    async (box) => {
      await box.go('/');
      await settle();
      const preloaded = loaded.includes(path);
      await box.go(`/${path}`).catch(() => false);
      return `${preloaded ? 'preloaded before any click · ' : ''}after opening /${path}: URL ${box.router.url}, loader ran: ${loaded.includes(path)}`;
    },
    { features: preload ? [withPreloading(PreloadAllModules)] : [] },
  );
}

/** canMatch decides whether a route exists for this user, before anything is downloaded. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, ChunkMeter, CaseList],
  selector: 'app-can-match-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './can-match-demo.html',
})
export default class CanMatchDemo {
  protected readonly role = inject(DemoRole);

  protected readonly cases: Case[] = [
    {
      code: "{ path: 'admin', loadChildren: …, canActivate: [() => false] }",
      run: () => guarded('admin', 'canActivate'),
    },
    {
      code: "{ path: 'reports', loadComponent: …, canActivate: [() => false] }",
      run: () => guarded('reports', 'canActivate'),
    },
    {
      code: "{ path: 'admin', loadChildren: …, canMatch: [() => false] }",
      run: () => guarded('admin', 'canMatch'),
    },
    {
      code: "withPreloading(PreloadAllModules)\n{ path: 'admin', loadChildren: …, canMatch: [() => false] }",
      run: () => guarded('admin', 'canMatch', true),
    },
  ];
}
