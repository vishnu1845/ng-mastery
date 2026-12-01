import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../_shared/mini-browser';
import { inSandbox } from '../_shared/sandbox';
import { HomePage, ShopPage } from '../_shared/sandbox-pages';

interface Call {
  code: string;
  go: () => Promise<boolean>;
}

/** Navigating from code: navigate() with commands, navigateByUrl() with a full URL. */
@Component({
  imports: [RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-navigate-demo',
  styleUrl: './navigate-demo.scss',
  templateUrl: './navigate-demo.html',
})
export default class NavigateDemo {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly calls: Call[] = [
    {
      code: "navigate(['products', 2], { relativeTo: route })",
      go: () => this.router.navigate(['products', 2], { relativeTo: this.route }),
    },
    {
      code: "navigate(['products'], { relativeTo: route, queryParams: { sort: 'price' } })",
      go: () =>
        this.router.navigate(['products'], {
          relativeTo: this.route,
          queryParams: { sort: 'price' },
        }),
    },
    {
      code: "navigateByUrl('/routing-basics/navigate/about')",
      go: () => this.router.navigateByUrl('/routing-basics/navigate/about'),
    },
    {
      code: "navigate(['.'], { relativeTo: route, replaceUrl: true })",
      go: () => this.router.navigate(['.'], { relativeTo: this.route, replaceUrl: true }),
    },
    {
      code: "navigate(['about'], { relativeTo: route, skipLocationChange: true })",
      go: () =>
        this.router.navigate(['about'], { relativeTo: this.route, skipLocationChange: true }),
    },
  ];

  protected readonly last = signal('');

  protected async run(call: Call): Promise<void> {
    const before = history.length;
    const result = await call.go();
    const added = history.length - before;
    this.last.set(`returned ${result} · router.url ${this.router.url} · history entries +${added}`);
  }

  protected readonly cases: Case[] = [
    {
      code: "// we are on /shop\nrouter.navigate(['home'])",
      run: () => fromShop((box) => box.router.navigate(['home'])),
    },
    {
      code: "// we are on /shop\nrouter.navigate(['home'], { relativeTo: shopRoute })",
      run: () =>
        fromShop((box) =>
          box.router.navigate(['home'], { relativeTo: box.router.routerState.root.firstChild }),
        ),
    },
    {
      code: "// we are on /shop\nrouter.navigateByUrl('home')",
      run: () => fromShop((box) => box.router.navigateByUrl('home')),
    },
    {
      code: "// we are on /shop\nrouter.navigateByUrl('/shop')",
      run: () => fromShop((box) => box.router.navigateByUrl('/shop')),
    },
  ];
}

/** A sandbox app on /shop, with /home and /shop/home: where does each call land? */
function fromShop(call: (box: { router: Router }) => Promise<boolean>): Promise<string> {
  const routes = [
    { path: 'home', component: HomePage },
    { path: 'shop', component: ShopPage, children: [{ path: 'home', component: HomePage }] },
  ];
  return inSandbox(routes, async (box) => {
    await box.go('/shop');
    const result = await call(box);
    return `returned ${result}, now on ${box.router.url}`;
  });
}
