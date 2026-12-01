import { Component, DestroyRef, inject, Injectable } from '@angular/core';
import { RouterLink, RouterOutlet, Routes, withAutoCleanupInjectors } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage } from '../../28-routing-basics/_shared/sandbox-pages';
import { cartStoreLog } from './cart-store';

/** A store for the test apps, counting its own life. */
const life = { created: 0, destroyed: 0 };

@Injectable()
class ShopStore {
  constructor() {
    life.created++;
    inject(DestroyRef).onDestroy(() => life.destroyed++);
  }
}

@Component({ selector: 'app-shop-with-store', template: '<p>Shop</p>' })
class ShopWithStore {
  protected readonly store = inject(ShopStore);
}

const shopRoutes: Routes = [
  { path: 'home', component: HomePage },
  { path: 'shop', component: ShopWithStore, providers: [ShopStore] },
];

/** Opens shop, home, shop, home, and reports the store's life. */
async function shopTwice(cleanup: boolean): Promise<string> {
  life.created = life.destroyed = 0;
  return inSandbox(
    shopRoutes,
    async (box) => {
      for (const url of ['/shop', '/home', '/shop', '/home']) await box.go(url);
      return `ShopStore created ${life.created}, destroyed ${life.destroyed}`;
    },
    { features: cleanup ? [withAutoCleanupInjectors()] : [] },
  );
}

/** providers on a route: one instance for that route and its children. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-route-providers-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './route-providers-demo.html',
})
export default class RouteProvidersDemo {
  protected readonly log = cartStoreLog;

  protected readonly cases: Case[] = [
    {
      code: "[{ path: 'shop', component: ShopWithStore, providers: [ShopStore] }, { path: 'home', … }]\n// open /shop, /home, /shop, /home",
      run: () => shopTwice(false),
    },
    {
      code: 'provideRouter(routes, withAutoCleanupInjectors())  // Angular 22.2\n// open /shop, /home, /shop, /home',
      run: () => shopTwice(true),
    },
  ];
}
