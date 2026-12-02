import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthState, DemoUser } from '../_shared/auth-state';

/** The login page: logs in, then goes back to where the guard stopped you. */
@Component({
  selector: 'app-login-page',
  template: `
    <h4 class="page-name">Log in</h4>
    <p class="mono return-url">returnUrl = {{ returnUrl() ?? 'none' }}</p>
    <div class="actions">
      <button type="button" class="btn-ghost" (click)="logIn('user')">Log in as a user</button>
      <button type="button" class="btn-ghost" (click)="logIn('admin')">Log in as an admin</button>
    </div>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthState);
  private readonly router = inject(Router);

  // ?returnUrl=… from the guard
  readonly returnUrl = input<string>();

  protected logIn(role: DemoUser['role']): void {
    this.auth.logIn(role);
    if (this.returnUrl()) this.router.navigateByUrl(this.returnUrl()!);
  }
}
