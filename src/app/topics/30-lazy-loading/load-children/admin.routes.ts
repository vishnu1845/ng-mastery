import { Component } from '@angular/core';
import { RouterLink, RouterOutlet, Routes } from '@angular/router';

// THE WHOLE ADMIN AREA, in one lazily loaded file: its routes and its pages

@Component({
  selector: 'app-admin-shell',
  imports: [RouterLink, RouterOutlet],
  template: `
    <h4 class="page-name">Admin</h4>
    <ul class="links">
      <li><a routerLink="users">users</a></li>
      <li><a routerLink="audit">audit</a></li>
    </ul>
    <router-outlet />
  `,
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
})
class AdminShell {}

@Component({ selector: 'app-admin-users', template: '<p class="admin-page">Admin · users</p>' })
class AdminUsers {}

@Component({ selector: 'app-admin-audit', template: '<p class="admin-page">Admin · audit log</p>' })
class AdminAudit {}

export default [
  {
    path: '',
    component: AdminShell,
    children: [
      { path: 'users', component: AdminUsers },
      { path: 'audit', component: AdminAudit },
    ],
  },
] satisfies Routes;
