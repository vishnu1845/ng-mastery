import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { MiniBrowser } from '../../28-routing-basics/_shared/mini-browser';
import { Breadcrumbs } from './breadcrumbs';

/** Static data on the routes, and state handed from one page to the next. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, Breadcrumbs],
  selector: 'app-route-data-state-demo',
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
  templateUrl: './route-data-state-demo.html',
})
export default class RouteDataStateDemo {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** Checkout finished: open the order and pass along where we came from. */
  protected placeOrder(): void {
    this.router.navigate(['orders', 7], {
      relativeTo: this.route,
      state: { from: 'checkout', total: 499 },
    });
  }
}
