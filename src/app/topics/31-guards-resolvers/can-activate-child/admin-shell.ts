import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

/** The admin area's layout, with its own outlet. */
@Component({
  selector: 'app-admin-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <h4 class="page-name">Admin</h4>
    <ul class="links">
      <li><a routerLink="users" routerLinkActive="active">users</a></li>
      <li><a routerLink="settings" routerLinkActive="active">settings</a></li>
      <li><a routerLink="audit" routerLinkActive="active">audit</a></li>
    </ul>
    <router-outlet />
  `,
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
})
export class AdminShell {}
