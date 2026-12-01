import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, ResolveFn, Router, RouterLink, RouterOutlet } from '@angular/router';
import { delay, filter, map } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../_shared/mini-browser';
import { inSandbox } from '../_shared/sandbox';
import { HomePage, ShopPage } from '../_shared/sandbox-pages';

/** A title resolver: builds the tab title from the route's params. */
export const messageTitle: ResolveFn<string> = (route) => `Message #${route.paramMap.get('id')}`;

/** Each route sets the browser tab's title. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-route-title-demo',
  styleUrl: '../_shared/routing.scss',
  templateUrl: './route-title-demo.html',
})
export default class RouteTitleDemo {
  private readonly document = inject(DOCUMENT);

  // THE TAB TITLE, read after each navigation (the TitleStrategy runs just after NavigationEnd)
  protected readonly tabTitle = toSignal(
    inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      delay(0),
      map(() => this.document.title),
    ),
    { initialValue: this.document.title },
  );

  protected readonly cases: Case[] = [
    {
      code: "// a parent with a title, a child without one\n[{ path: 'shop', title: 'Shop', component: ShopPage, children: [{ path: 'cart', component: HomePage }] }]\nrouter.navigateByUrl('/shop/cart')",
      run: () =>
        inSandbox(
          [
            {
              path: 'shop',
              title: 'Shop',
              component: ShopPage,
              children: [{ path: 'cart', component: HomePage }],
            },
          ],
          async (box) => {
            await box.go('/shop/cart');
            return `title "${box.title()}"`;
          },
        ),
    },
    {
      code: "// a title that waits for a slow resolver\n[{ path: 'shop', component: ShopPage, title: () => delay(300, 'Shop') }]\nrouter.navigateByUrl('/shop')",
      run: () =>
        inSandbox(
          [
            {
              path: 'shop',
              component: ShopPage,
              title: () => new Promise<string>((done) => setTimeout(() => done('Shop'), 300)),
            },
          ],
          async (box) => {
            const started = performance.now();
            await box.go('/shop');
            const took = Math.round((performance.now() - started) / 100) * 100;
            return `title "${box.title()}", the navigation took about ${took} ms`;
          },
        ),
    },
  ];
}
