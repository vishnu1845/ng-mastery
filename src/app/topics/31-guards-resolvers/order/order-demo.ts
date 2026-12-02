import { Component, Injectable } from '@angular/core';
import { CanActivate, mapToCanActivate, RouterOutlet, Routes } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage } from '../../28-routing-basics/_shared/sandbox-pages';

/** A parent page with an outlet, for the test apps. */
@Component({ selector: 'app-parent-page', imports: [RouterOutlet], template: '<router-outlet />' })
class ParentPage {}

const wait = (ms: number) => new Promise<boolean>((done) => setTimeout(() => done(true), ms));

/** Leaves /old for /parent/child, logging every guard and resolver as it starts and ends. */
function runOrder(): Promise<string> {
  const log: string[] = [];
  const step =
    (name: string, ms = 0) =>
    async () => {
      log.push(name);
      if (ms) {
        await wait(ms);
        log.push(`${name} done`);
      }
      return true;
    };
  const routes: Routes = [
    { path: 'old', component: HomePage, canDeactivate: [step('old: canDeactivate')] },
    {
      path: 'parent',
      component: ParentPage,
      canActivate: [step('parent: canActivate 1 (100 ms)', 100), step('parent: canActivate 2')],
      canActivateChild: [step('parent: canActivateChild')],
      resolve: { a: step('parent: resolve') },
      children: [
        {
          path: 'child',
          component: HomePage,
          canActivate: [step('child: canActivate')],
          resolve: { b: step('child: resolve') },
        },
      ],
    },
  ];
  return inSandbox(routes, async (box) => {
    await box.go('/old');
    log.length = 0;
    await box.go('/parent/child');
    return log.join(' → ');
  });
}

let legacyRuns = 0;

/** The old way: a class that implements CanActivate. */
@Injectable({ providedIn: 'root' })
class LegacyGuard implements CanActivate {
  canActivate(): boolean {
    legacyRuns++;
    return true;
  }
}

/** Opens /shop guarded by a class, given in the way `guards` says. */
function classGuard(asToken: boolean): Promise<string> {
  legacyRuns = 0;
  const guards = asToken ? [LegacyGuard] : mapToCanActivate([LegacyGuard]);
  return inSandbox([{ path: 'shop', component: HomePage, canActivate: guards }], async (box) => {
    const done = await box.go('/shop');
    return `returned ${done}, the class guard ran ${legacyRuns} time(s)`;
  });
}

/** The order guards and resolvers run in, and class-based guards. */
@Component({
  imports: [CaseList],
  selector: 'app-order-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './order-demo.html',
})
export default class OrderDemo {
  protected readonly orderCases: Case[] = [
    { code: '// from /old to /parent/child, every guard and resolver logs itself', run: runOrder },
  ];

  protected readonly classCases: Case[] = [
    {
      code: 'canActivate: [LegacyGuard]  // a class token: deprecated',
      run: () => classGuard(true),
    },
    { code: 'canActivate: mapToCanActivate([LegacyGuard])', run: () => classGuard(false) },
  ];
}
