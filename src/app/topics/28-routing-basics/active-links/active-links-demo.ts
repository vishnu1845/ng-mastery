import { Component, inject } from '@angular/core';
import {
  ActivatedRoute,
  isActive,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { MiniBrowser } from '../_shared/mini-browser';

/** The same small app, with links that highlight themselves when their page is open. */
@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, MiniBrowser],
  selector: 'app-active-links-demo',
  styleUrl: '../_shared/routing.scss',
  templateUrl: './active-links-demo.html',
})
export default class ActiveLinksDemo {
  private readonly router = inject(Router);
  private readonly lesson = this.router.serializeUrl(
    this.router.createUrlTree(['.'], { relativeTo: inject(ActivatedRoute) }),
  );

  // isActive(): the same check as routerLinkActive, as a signal you can use anywhere
  protected readonly productsOpen = isActive(`${this.lesson}/products`, this.router);
  protected readonly productsExact = isActive(`${this.lesson}/products`, this.router, {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'ignored',
  });
}
