import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { HomePage, ShopPage } from '../../28-routing-basics/_shared/sandbox-pages';
import { ChunkMeter } from '../_shared/chunk-meter';

/** loadComponent: one route, one component, downloaded on first use. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, ChunkMeter, CaseList],
  selector: 'app-load-component-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './load-component-demo.html',
})
export default class LoadComponentDemo {
  protected readonly cases: Case[] = [
    {
      code: "let calls = 0;\n{ path: 'shop', loadComponent: () => { calls++; return import('./shop-page'); } }\n// open /shop, /home, /shop, /home, /shop",
      run: () => {
        let calls = 0;
        return inSandbox(
          [
            { path: 'home', component: HomePage },
            {
              path: 'shop',
              loadComponent: () => {
                calls++;
                return Promise.resolve(ShopPage);
              },
            },
          ],
          async (box) => {
            for (const url of ['/shop', '/home', '/shop', '/home', '/shop']) await box.go(url);
            return `the loader ran ${calls} time(s)`;
          },
        );
      },
    },
    {
      code: "// the first download fails (offline), the second works\nloadComponent: () => (++calls === 1 ? Promise.reject(new Error('offline')) : import('./shop-page'))",
      run: () => {
        let calls = 0;
        return inSandbox(
          [
            { path: 'home', component: HomePage },
            {
              path: 'shop',
              loadComponent: () =>
                ++calls === 1 ? Promise.reject(new Error('offline')) : Promise.resolve(ShopPage),
            },
          ],
          async (box) => {
            const first = await box.go('/shop').catch((error: Error) => `threw "${error.message}"`);
            const second = await box.go('/shop');
            return `1st: ${first} · 2nd: ${second}, showing "${box.host.textContent}" · loader calls: ${calls}`;
          },
        );
      },
    },
  ];
}
