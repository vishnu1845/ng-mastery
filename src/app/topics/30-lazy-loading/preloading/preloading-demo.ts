import { Component, Injectable } from '@angular/core';
import {
  NoPreloading,
  PreloadAllModules,
  PreloadingStrategy,
  Route,
  RouterFeatures,
  withPreloading,
} from '@angular/router';
import { Observable, of } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { lazyRoutes, settle } from '../_shared/loaders';

/** A custom strategy: preload only the routes marked with data: { preload: true }. */
@Injectable({ providedIn: 'root' })
export class PreloadMarked implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    return route.data?.['preload'] ? load() : of(null);
  }
}

/** Starts a test app on /, waits a moment, and says which lazy routes were downloaded. */
function preloadedWith(features: RouterFeatures[]): Promise<string> {
  const loaded: string[] = [];
  const routes = lazyRoutes(loaded, { admin: { data: { preload: true } } });
  return inSandbox(
    routes,
    async (box) => {
      await box.go('/');
      await settle();
      const before = loaded.length ? loaded.join(', ') : 'nothing';
      await box.go('/reports');
      return `downloaded before any click: ${before} · after opening /reports: ${loaded.join(', ')}`;
    },
    { features },
  );
}

/** What gets downloaded in the background, under each preloading strategy. */
@Component({
  imports: [CaseList],
  selector: 'app-preloading-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './preloading-demo.html',
})
export default class PreloadingDemo {
  protected readonly cases: Case[] = [
    { code: 'provideRouter(routes)  // the default', run: () => preloadedWith([]) },
    {
      code: 'provideRouter(routes, withPreloading(NoPreloading))',
      run: () => preloadedWith([withPreloading(NoPreloading)]),
    },
    {
      code: 'provideRouter(routes, withPreloading(PreloadAllModules))',
      run: () => preloadedWith([withPreloading(PreloadAllModules)]),
    },
    {
      code: 'provideRouter(routes, withPreloading(PreloadMarked))\n// admin has data: { preload: true }',
      run: () => preloadedWith([withPreloading(PreloadMarked)]),
    },
  ];
}
