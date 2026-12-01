import { Component, DestroyRef, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PageLog } from '../_shared/page-log';

/** The parent page: its own menu, and its own outlet for the child pages. */
@Component({
  selector: 'app-products-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <h4 class="shell-title">Products (parent) · instance #{{ instance }}</h4>
    <ul class="links">
      @for (id of ids; track id) {
        <!-- RELATIVE to this route: "1" means products/1 -->
        <li>
          <a [routerLink]="[id]" routerLinkActive="active">Product {{ id }}</a>
        </li>
      }
      <li><a routerLink="..">Back to home</a></li>
    </ul>
    <div class="child">
      <router-outlet />
    </div>
  `,
  styleUrl: './products-shell.scss',
})
export class ProductsShell {
  private readonly log = inject(PageLog);
  protected readonly ids = [1, 2, 3];
  protected readonly instance = this.log.add('created', 'Products');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.log.add('destroyed', 'Products'));
  }
}
