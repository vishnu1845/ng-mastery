import { Component, computed, inject } from '@angular/core';
import { RedirectCommand, Router, RouterLink, RouterOutlet, Routes } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage, ShopPage } from '../../28-routing-basics/_shared/sandbox-pages';
import { ShowTimer } from './user-pages';

/** Opens /shop in a test app whose resolver does `resolve`, and reports the outcome. */
function shopWithResolver(resolve: () => unknown): Promise<string> {
  const routes: Routes = [
    { path: 'home', component: HomePage },
    { path: 'login', component: HomePage },
    { path: 'shop', component: ShopPage, resolve: { data: resolve } },
  ];
  return inSandbox(routes, async (box) => {
    await box.go('/home');
    const result = await box.go('/shop').then(
      (value) => `returned ${value}`,
      (error: Error) => `threw "${error.message}"`,
    );
    return `${result} · now on ${box.router.url}`;
  });
}

/** Data loaded before the page opens, compared with loading inside the page. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-resolvers-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './resolvers-demo.html',
})
export default class ResolversDemo {
  protected readonly timer = inject(ShowTimer);
  private readonly router = inject(Router);
  protected readonly navigating = computed(() => this.router.currentNavigation() !== null);

  protected readonly cases: Case[] = [
    {
      code: "resolve: { data: () => { throw new Error('API down'); } }",
      run: () =>
        shopWithResolver(() => {
          throw new Error('API down');
        }),
    },
    {
      code: "resolve: { data: () => new RedirectCommand(inject(Router).parseUrl('/login')) }",
      run: () => shopWithResolver(() => new RedirectCommand(inject(Router).parseUrl('/login'))),
    },
    {
      code: "resolve: { data: () => { throw new RedirectCommand(inject(Router).parseUrl('/login')); } }",
      run: () =>
        shopWithResolver(() => {
          throw new RedirectCommand(inject(Router).parseUrl('/login'));
        }),
    },
  ];
}
