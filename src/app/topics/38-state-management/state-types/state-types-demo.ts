import { Component, input, Type } from '@angular/core';
import { withComponentInputBinding } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { inStoreApp, plural, StoreApp, textOf } from '../_shared/store-app';
import { LocalCounter, SharedCounter } from './counters';
import { CachedProductCount, OwnProductCount } from './product-count';
import { ShopPage } from './shop-page';

/** A page that reads ?sort= from the URL. */
@Component({
  selector: 'app-sorted-list',
  template: 'Sorted by {{ sort() ?? "name" }}',
})
class SortedList {
  readonly sort = input<string>();
}

/** Clicks the first button of a mounted component n times and waits for the screen. */
async function click(app: StoreApp, host: HTMLElement, times: number): Promise<void> {
  for (let i = 0; i < times; i++) host.querySelector('button')!.click();
  await app.settle();
}

/** Where does each kind of state live, and how long does it last? Measured. */
@Component({
  imports: [CaseList, ShopPage],
  selector: 'app-state-types-demo',
  styleUrl: '../_shared/state-lesson.scss',
  templateUrl: './state-types-demo.html',
})
export default class StateTypesDemo {
  // URL STATE: ?sort=price, bound by the router (withComponentInputBinding)
  readonly sort = input<string>();

  /** Clicks a counter 3 times, destroys it, creates a new one, reads both. */
  private remount(type: Type<unknown>): Promise<string> {
    return inStoreApp([], async (app) => {
      const first = app.mount(type);
      await click(app, first.location.nativeElement, 3);
      const before = textOf(first);
      first.destroy();
      const second = app.mount(type);
      await app.settle();
      return `before: "${before}" · a new component: "${textOf(second)}"`;
    });
  }

  /** Mounts two copies of a product count and counts the requests. */
  private twoCopies(type: Type<unknown>): Promise<string> {
    return inStoreApp([], async (app) => {
      const a = app.mount(type);
      const b = app.mount(type);
      await app.settle();
      return `"${textOf(a)}" and "${textOf(b)}" · ${plural(app.requests.length, 'request')}`;
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'LOCAL: count = signal(0) in the component. Click 3 times, destroy it, create another',
      run: () => this.remount(LocalCounter),
    },
    {
      code: 'SHARED: count = signal(0) in a root service. Same steps',
      run: () => this.remount(SharedCounter),
    },
    {
      code: 'SHARED: two components inject the service. Click the first, read the second',
      run: () =>
        inStoreApp([], async (app) => {
          const first = app.mount(SharedCounter);
          const second = app.mount(SharedCounter);
          await click(app, first.location.nativeElement, 1);
          return `the second shows "${textOf(second)}"`;
        }),
    },
    {
      code: "SERVER: two components, each with httpResource(() => 'api/products')",
      run: () => this.twoCopies(OwnProductCount),
    },
    {
      code: 'SERVER: two components read one httpResource kept in a root service',
      run: () => this.twoCopies(CachedProductCount),
    },
    {
      code: "URL: { path: 'shop', component: SortedList } + withComponentInputBinding(). Open /shop?sort=price, then /shop",
      run: () =>
        inSandbox(
          [{ path: 'shop', component: SortedList }],
          async (box) => {
            await box.go('/shop?sort=price');
            const sorted = box.host.textContent!.trim();
            await box.go('/shop');
            return `/shop?sort=price: "${sorted}" · /shop: "${box.host.textContent!.trim()}"`;
          },
          { features: [withComponentInputBinding()] },
        ),
    },
  ];
}
