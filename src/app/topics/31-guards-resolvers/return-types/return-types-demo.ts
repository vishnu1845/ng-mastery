import { Component, inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { NEVER, of } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage, ShopPage } from '../../28-routing-basics/_shared/sandbox-pages';
import { LoginPage } from '../can-activate/login-page';

/** Starts a test app on /home, opens /shop (guarded by `guard`), and reports what happened. */
function openShopWith(guard: CanActivateFn): Promise<string> {
  const routes = [
    { path: 'home', component: HomePage },
    { path: 'login', component: LoginPage },
    { path: 'shop', component: ShopPage, canActivate: [guard] },
  ];
  return inSandbox(routes, async (box) => {
    await box.go('/home');
    const started = performance.now();
    const gaveUp = new Promise<string>((done) =>
      setTimeout(() => done('still waiting after 1 s'), 1000),
    );
    const result = await Promise.race([
      box.go('/shop').then(
        (value) => `returned ${value}`,
        (error: Error) => `threw "${error.message}"`,
      ),
      gaveUp,
    ]);
    const ms = Math.round((performance.now() - started) / 100) * 100;
    const page = box.host.querySelector('router-outlet')?.nextElementSibling;
    const shown = page?.querySelector('h4')?.textContent ?? page?.textContent;
    const address = box.address.pathname;
    return `${result} · router.url ${box.router.url} · address bar ${address} · shows "${shown}"${ms >= 200 ? ` · after ~${ms} ms` : ''}`;
  });
}

/** Every kind of value a guard can return, and what the router does with it. */
@Component({
  imports: [CaseList],
  selector: 'app-return-types-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './return-types-demo.html',
})
export default class ReturnTypesDemo {
  protected readonly cases: Case[] = [
    { code: 'canActivate: [() => true]', run: () => openShopWith(() => true) },
    { code: 'canActivate: [() => false]', run: () => openShopWith(() => false) },
    {
      code: "canActivate: [() => inject(Router).parseUrl('/login')]  // a UrlTree",
      run: () => openShopWith(() => inject(Router).parseUrl('/login')),
    },
    {
      code: "canActivate: [() => new RedirectCommand(inject(Router).parseUrl('/login'), { skipLocationChange: true })]",
      run: () =>
        openShopWith(
          () =>
            new RedirectCommand(inject(Router).parseUrl('/login'), { skipLocationChange: true }),
        ),
    },
    {
      code: 'canActivate: [() => new Promise((done) => setTimeout(() => done(true), 300))]',
      run: () => openShopWith(() => new Promise((done) => setTimeout(() => done(true), 300))),
    },
    {
      code: 'canActivate: [() => of(false, true)]',
      run: () => openShopWith(() => of(false, true)),
    },
    {
      code: 'canActivate: [() => NEVER]  // an Observable that never emits',
      run: () => openShopWith(() => NEVER),
    },
    {
      code: "canActivate: [() => { throw new Error('auth service down'); }]",
      run: () =>
        openShopWith(() => {
          throw new Error('auth service down');
        }),
    },
  ];
}
