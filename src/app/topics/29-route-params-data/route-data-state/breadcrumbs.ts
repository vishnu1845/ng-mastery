import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

/** Builds "Shop › Orders › Order" from each open route's data.breadcrumb. */
@Component({
  selector: 'app-breadcrumbs',
  template: `<p class="crumbs mono" aria-label="Breadcrumbs">{{ crumbs().join(' › ') }}</p>`,
  styles: `
    .crumbs {
      margin: 0;
      font-size: var(--fs-sm);
    }
  `,
})
export class Breadcrumbs {
  private readonly router = inject(Router);

  protected readonly crumbs = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.collect()),
    ),
    { initialValue: this.collect() },
  );

  /** Walks from the root to the open page, keeping each route's own breadcrumb. */
  private collect(): string[] {
    const crumbs: string[] = [];
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (route) {
      const own = route.routeConfig?.data?.['breadcrumb'];
      if (own) crumbs.push(own);
      route = route.firstChild;
    }
    return crumbs;
  }
}
