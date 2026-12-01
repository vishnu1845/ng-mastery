import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { show } from './route-tools';

/** users/:id — a parent page with two tabs (child routes) and its own outlet. */
@Component({
  selector: 'app-user-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <h4 class="page-name">User {{ id() }}</h4>
    <ul class="links tabs">
      <li><a routerLink="profile" routerLinkActive="active">profile</a></li>
      <li><a routerLink="posts" routerLinkActive="active">posts</a></li>
    </ul>
    <div class="tab">
      <router-outlet />
    </div>
  `,
  styleUrl: '../../28-routing-basics/_shared/routing.scss',
})
export class UserShell {
  readonly id = input<string>();
}

/** users/:id/profile — its own path has no :id. Does it still see one? */
@Component({
  selector: 'app-profile-tab',
  template: `
    <dl class="facts-list mono">
      <dt>id input</dt>
      <dd class="tab-id">{{ id() === undefined ? 'undefined' : '"' + id() + '"' }}</dd>
      <dt>route.params</dt>
      <dd class="tab-params">{{ params() }}</dd>
      <dt>route.parent.params</dt>
      <dd class="parent-params">{{ parentParams() }}</dd>
      <dt>data keys</dt>
      <dd class="tab-data">{{ dataKeys }}</dd>
    </dl>
  `,
  styleUrl: './facts-list.scss',
})
export class ProfileTab {
  private readonly route = inject(ActivatedRoute);

  readonly id = input<string>();

  // READ AS SIGNALS: the tab is reused when only the user changes
  private readonly own = toSignal(this.route.params, { requireSync: true });
  private readonly fromParent = toSignal(this.route.parent?.params ?? of({}), {
    requireSync: true,
  });
  protected readonly params = computed(() => show(this.own()));
  protected readonly parentParams = computed(() => show(this.fromParent()));
  protected readonly dataKeys = Object.keys(this.route.snapshot.data).join(', ') || 'none';
}

/** users/:id/posts — navigates relative to itself. */
@Component({
  selector: 'app-posts-tab',
  template: `
    <div class="calls">
      @for (call of calls; track call.code) {
        <button type="button" class="mono call" (click)="go(call.commands, call.parent)">
          {{ call.code }}
        </button>
      }
    </div>
  `,
  styleUrl: './facts-list.scss',
})
export class PostsTab {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly calls = [
    { code: "navigate(['../profile'], { relativeTo: route })", commands: ['../profile'] },
    { code: "navigate(['profile'], { relativeTo: route })", commands: ['profile'] },
    {
      code: "navigate(['profile'], { relativeTo: route.parent })",
      commands: ['profile'],
      parent: true,
    },
    { code: "navigate(['../../3/posts'], { relativeTo: route })", commands: ['../../3/posts'] },
    { code: "navigate(['../..'], { relativeTo: route })", commands: ['../..'] },
  ];

  // RELATIVE TO THIS PAGE'S ROUTE (or its parent): the address bar shows where it lands
  protected go(commands: string[], parent = false): void {
    this.router.navigate(commands, { relativeTo: parent ? this.route.parent : this.route });
  }
}
