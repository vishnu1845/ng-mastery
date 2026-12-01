import { Component } from '@angular/core';
import { RouterLink, RouterOutlet, Routes } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { ShopPage } from '../../28-routing-basics/_shared/sandbox-pages';

const shopRoutes: Routes = [{ path: 'shop', component: ShopPage }];

/** Query params: optional filters after the "?", shared by every route. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-query-params-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './query-params-demo.html',
})
export default class QueryParamsDemo {
  protected readonly cases: Case[] = [
    {
      code: "// URL: /shop?tag=new&tag=sale\nroute.queryParamMap.get('tag') · getAll('tag')",
      run: () =>
        inSandbox(shopRoutes, async (box) => {
          await box.go('/shop?tag=new&tag=sale');
          const query = box.router.routerState.snapshot.root.queryParamMap;
          return `${JSON.stringify(query.get('tag'))} · ${JSON.stringify(query.getAll('tag'))}`;
        }),
    },
    {
      code: "// URL: /shop?page=2&inStock\nroute.queryParamMap.get('page') · get('inStock') · get('sort')",
      run: () =>
        inSandbox(shopRoutes, async (box) => {
          await box.go('/shop?page=2&inStock');
          const query = box.router.routerState.snapshot.root.queryParamMap;
          return [query.get('page'), query.get('inStock'), query.get('sort')]
            .map((value) => JSON.stringify(value))
            .join(' · ');
        }),
    },
    {
      code: "router.navigate(['/shop'], {\n  queryParams: { page: 2, sort: null, q: undefined, tags: ['a', 'b'] },\n})",
      run: () =>
        inSandbox(shopRoutes, async (box) => {
          await box.router.navigate(['/shop'], {
            queryParams: { page: 2, sort: null, q: undefined, tags: ['a', 'b'] },
          });
          return `URL ${box.router.url}`;
        }),
    },
    {
      code: "router.navigateByUrl('/shop?q=a b&city=Pune')",
      run: () =>
        inSandbox(shopRoutes, async (box) => {
          await box.go('/shop?q=a b&city=Pune');
          return `URL ${box.router.url}, page shown: ${box.host.textContent}`;
        }),
    },
  ];
}
