import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../_shared/mini-browser';
import { inSandbox } from '../_shared/sandbox';
import { HomePage, NotFoundPage, ShopPage } from '../_shared/sandbox-pages';

/** Old URLs that move, an empty path that redirects, and a page for everything else. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-redirects-404-demo',
  styleUrl: '../_shared/routing.scss',
  templateUrl: './redirects-404-demo.html',
})
export default class Redirects404Demo {
  protected readonly cases: Case[] = [
    {
      code: "[{ path: '', redirectTo: 'home' }, { path: 'home', … }]  // no pathMatch\nrouter.navigateByUrl('/home')",
      run: () =>
        shownAfter(
          [
            { path: '', redirectTo: 'home' },
            { path: 'home', component: HomePage },
          ],
          '/home',
        ),
    },
    {
      code: "[{ path: '**', component: NotFoundPage }, { path: 'home', … }]\nrouter.navigateByUrl('/home')",
      run: () =>
        shownAfter(
          [
            { path: '**', component: NotFoundPage },
            { path: 'home', component: HomePage },
          ],
          '/home',
        ),
    },
    {
      code: "[{ path: 'a', redirectTo: '/b' }, { path: 'b', redirectTo: '/a' }, { path: '**', … }]\nrouter.navigateByUrl('/a')",
      run: () =>
        shownAfter(
          [
            { path: 'a', redirectTo: '/b' },
            { path: 'b', redirectTo: '/a' },
            { path: '**', component: NotFoundPage },
          ],
          '/a',
        ),
    },
    {
      code: "[{ path: 'shop', component: ShopPage }]  // no '**'\nrouter.navigateByUrl('/sale')",
      run: () => shownAfter([{ path: 'shop', component: ShopPage }], '/sale'),
    },
  ];
}

/** Builds a test app with these routes, navigates, and says what is on screen. */
function shownAfter(routes: Parameters<typeof inSandbox>[0], url: string): Promise<string> {
  return inSandbox(routes, async (box) => {
    await box.go(url);
    const shown = box.host.querySelector('router-outlet')?.nextElementSibling?.textContent;
    return `URL ${box.router.url}, shows "${shown}"`;
  });
}
