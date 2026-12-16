import { Component, inject } from '@angular/core';
import { Can } from './can';
import { CurrentUser, Role } from './current-user';

/** A post's toolbar: each button needs a permission. */
@Component({
  selector: 'app-post-actions',
  imports: [Can],
  template: `
    <div class="segmented" role="group" aria-label="Signed in as">
      @for (role of roles; track role) {
        <button
          type="button"
          class="btn-ghost"
          [attr.aria-pressed]="user.role() === role"
          (click)="user.role.set(role)"
        >
          {{ role }}
        </button>
      }
    </div>
    <article class="post">
      <h4>Signals changed how I write components</h4>
      <div class="row actions">
        <button type="button" class="btn-ghost" *appCan="'read'">Read</button>
        <button type="button" class="btn-ghost" *appCan="'edit'">Edit</button>
        <button type="button" class="btn-ghost" *appCan="'delete'">Delete</button>
        <button type="button" class="btn-ghost" *appCan="'manage-users'">Manage users</button>
      </div>
    </article>
  `,
  styles: `
    [aria-pressed='true'] {
      border-color: var(--accent);
      color: var(--accent);
    }
    .post h4 {
      margin: var(--space-3) 0 var(--space-2);
    }
  `,
})
export class PostActions {
  protected readonly user = inject(CurrentUser);
  protected readonly roles: Role[] = ['viewer', 'editor', 'admin'];
}
