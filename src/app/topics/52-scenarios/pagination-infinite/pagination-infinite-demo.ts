import { ApplicationRef, Component, EnvironmentInjector, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { wait } from '../../36-change-detection/_shared/zone-app';
import { requests, ScenarioApi, withApi } from '../_shared/scenario-api';
import { InfiniteProducts } from './infinite-products';
import { ProductPages } from './product-pages';

const names = (pages: ProductPages) =>
  (pages.products.value() ?? []).map((product) => product.name).join(', ');

@Component({
  selector: 'app-pagination-infinite-demo',
  imports: [CaseList, InfiniteProducts, ProductPages],
  templateUrl: './pagination-infinite-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class PaginationInfiniteDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);

  /** The numbered pages on a fresh backend, attached so httpResource runs, page 1 loaded. */
  private pages(
    run: (box: Mounted<ProductPages>, api: ScenarioApi) => Promise<string>,
    delay = 30,
  ): Promise<string> {
    return withApi(this.env, { delay }, (api) =>
      measure(
        ProductPages,
        api.injector,
        async (box) => {
          await this.appRef.whenStable();
          return run(box, api);
        },
        { attach: true },
      ),
    );
  }

  /** The infinite list on a fresh backend (detached: no observer, loadMore() is called directly). */
  private infinite(
    run: (list: InfiniteProducts, api: ScenarioApi) => Promise<string>,
  ): Promise<string> {
    return withApi(this.env, {}, (api) =>
      measure(InfiniteProducts, api.injector, (box) => run(box.instance, api)),
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'httpResource: page 1, 4 per page, total from X-Total-Count',
      run: () =>
        this.pages(
          async (box, api) =>
            `${names(box.instance)} · total ${box.instance.total()} → ${box.instance.pages()} pages · ${requests(api.server)}`,
        ),
    },
    {
      code: 'page.set(3): the last page',
      run: () =>
        this.pages(async (box) => {
          box.instance.page.set(3);
          await this.appRef.whenStable();
          const next = [...box.host.querySelectorAll('button')].at(-1) as HTMLButtonElement;
          return `${names(box.instance)} · Next disabled: ${next.disabled}`;
        }),
    },
    {
      code: 'page.set(2), read before the answer arrives (server takes 300 ms)',
      run: () =>
        this.pages(async (box) => {
          box.instance.page.set(2);
          await wait(60);
          const value = box.instance.products.value();
          const during = `status ${box.instance.products.status()} · value() ${value === undefined ? 'undefined' : `${value.length} rows`} · pages ${box.instance.pages()}`;
          await this.appRef.whenStable();
          return `${during} → after: ${box.instance.products.status()}, ${box.instance.products.value()?.length} rows`;
        }, 300),
    },
    {
      code: 'Infinite list: loadMore() three times',
      run: () =>
        this.infinite(async (list, api) => {
          const sizes: number[] = [];
          for (let page = 0; page < 3; page++) {
            await list.loadMore();
            sizes.push(list.items().length);
          }
          return `items ${sizes.join(' → ')} · done: ${list.done()} · ${requests(api.server)}`;
        }),
    },
    {
      code: 'loadMore() again after the last page',
      run: () =>
        this.infinite(async (list, api) => {
          for (let page = 0; page < 3; page++) await list.loadMore();
          await list.loadMore();
          return `requests: ${api.server.log.length} · items: ${list.items().length}`;
        }),
    },
    {
      code: 'The observer fires twice at once: two loadMore() calls',
      run: () =>
        this.infinite(async (list, api) => {
          await Promise.all([list.loadMore(), list.loadMore()]);
          return `requests: ${api.server.log.length} · items: ${list.items().length}`;
        }),
    },
    {
      code: 'Product 2 is deleted on the server after page 1, then page 2 loads',
      run: () =>
        this.infinite(async (list, api) => {
          await list.loadMore();
          await firstValueFrom(api.http.delete('api/products/2'));
          await list.loadMore();
          const ids = list.items().map((product) => product.id);
          const missing = [5, 6, 7, 8].filter((id) => !ids.includes(id));
          return `on screen: ${ids.join(', ')} · never shown: ${missing.join(', ')}`;
        }),
    },
  ];
}
