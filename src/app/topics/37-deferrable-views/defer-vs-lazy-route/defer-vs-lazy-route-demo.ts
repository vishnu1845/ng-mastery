import { Component, EnvironmentInjector, inject } from '@angular/core';
import { PreloadAllModules, withPreloading } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage } from '../../28-routing-basics/_shared/sandbox-pages';
import { countScripts, runLab, wait } from '../_shared/defer-lab';
import { jsFiles } from '../_shared/network';
import { InvoiceBlock } from './probes';
import { ReportSideBySide } from './report-side-by-side';

/** "1 JS file" for a route: HMR doesn't change routes, so no note. */
const routeFiles = (count: number) => jsFiles(count, false);

/** A lazy route and a @defer block, side by side and measured. */
@Component({
  imports: [CaseList, ReportSideBySide],
  selector: 'app-defer-vs-lazy-route-demo',
  styleUrl: '../_shared/defer-lesson.scss',
  templateUrl: './defer-vs-lazy-route-demo.html',
})
export default class DeferVsLazyRouteDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: "{ path: 'invoice', loadComponent: () => import('./invoice-page') }: a 400 ms chunk, read at 200 ms",
      run: () =>
        inSandbox(
          [
            { path: '', component: HomePage },
            {
              path: 'invoice',
              loadComponent: () => import('./invoice-page').then((m) => m.InvoicePage),
            },
          ],
          async (box) => {
            const scripts = countScripts();
            const done = box.go('/invoice');
            await wait(200);
            const during = `"${box.host.textContent}" at ${box.address.pathname}`;
            await done;
            const after = `"${box.host.textContent}" at ${box.address.pathname}`;
            scripts.stop();
            return `at 200 ms: ${during} · after: ${after} · ${routeFiles(scripts.count())}`;
          },
        ),
    },
    {
      code: '@defer (on immediate) + @loading: the same 400 ms wait, read at 200 ms',
      run: () =>
        runLab(InvoiceBlock, this.env, async (lab) => {
          await lab.wait(200);
          const during = lab.state();
          await lab.until('content');
          return `at 200 ms: ${during} · after: ${lab.state()} · ${jsFiles(lab.files())}`;
        }),
    },
    {
      code: 'withPreloading(PreloadAllModules): open /, wait 1 s, then open /stats',
      run: () =>
        inSandbox(
          [
            { path: '', component: HomePage },
            { path: 'stats', loadComponent: () => import('./stats-page').then((m) => m.StatsPage) },
          ],
          async (box) => {
            const scripts = countScripts();
            await box.go('/');
            await wait(1000);
            const before = scripts.count();
            const start = performance.now();
            await box.go('/stats');
            const fast = performance.now() - start < 300;
            scripts.stop();
            return `before opening /stats: ${routeFiles(before)} (preloaded) · opening it: ${routeFiles(scripts.count() - before)} more, under 300 ms: ${fast}`;
          },
          { features: [withPreloading(PreloadAllModules)] },
        ),
    },
  ];
}
