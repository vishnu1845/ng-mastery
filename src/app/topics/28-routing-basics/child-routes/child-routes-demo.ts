import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../_shared/mini-browser';
import { PageLog } from '../_shared/page-log';
import { inSandbox } from '../_shared/sandbox';
import { HomePage, ShopPage } from '../_shared/sandbox-pages';

/** A parent route with children: the parent stays, only its outlet changes. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-child-routes-demo',
  styleUrl: '../_shared/routing.scss',
  templateUrl: './child-routes-demo.html',
})
export default class ChildRoutesDemo {
  protected readonly log = inject(PageLog);

  constructor() {
    this.log.reset();
  }

  protected readonly cases: Case[] = [
    {
      code: "// ShopPage has no <router-outlet>\n[{ path: 'shop', component: ShopPage, children: [{ path: 'item', component: HomePage }] }]\nrouter.navigateByUrl('/shop/item')",
      run: () =>
        inSandbox(
          [
            {
              path: 'shop',
              component: ShopPage,
              children: [{ path: 'item', component: HomePage }],
            },
          ],
          async (box) => {
            const done = await box.go('/shop/item');
            return `returned ${done}, the screen shows "${box.host.textContent}"`;
          },
        ),
    },
    {
      code: "// no component on the parent\n[{ path: 'shop', children: [{ path: 'item', component: HomePage }] }]\nrouter.navigateByUrl('/shop/item')",
      run: () =>
        inSandbox(
          [{ path: 'shop', children: [{ path: 'item', component: HomePage }] }],
          async (box) => {
            const done = await box.go('/shop/item');
            return `returned ${done}, the screen shows "${box.host.textContent}"`;
          },
        ),
    },
  ];
}
