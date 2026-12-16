import { httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, Routes } from '@angular/router';
import { errorText } from '../_shared/scenario-api';
import { authGuard } from './auth-interceptor';
import { AuthStore } from './auth-store';

@Component({
  selector: 'app-public-page',
  imports: [RouterLink],
  template: `
    <p>A public page: anyone can see it.</p>
    <nav class="row">
      <a routerLink="/account">My account (signed in only)</a>
      <a routerLink="/login">Sign in</a>
    </nav>
  `,
})
export class PublicPage {}

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  template: `
    <form class="form" [formGroup]="form" (ngSubmit)="submit()">
      <div class="field">
        <label for="login-user">Username</label>
        <input id="login-user" formControlName="username" autocomplete="username" />
      </div>
      <div class="field">
        <label for="login-password">Password</label>
        <input
          id="login-password"
          type="password"
          formControlName="password"
          autocomplete="current-password"
        />
        <p class="field-hint">Any username. The password is: angular</p>
      </div>
      @if (error()) {
        <p class="text-danger error" role="alert">{{ error() }}</p>
      }
      <div class="form-actions">
        <button type="submit" class="btn-primary" [disabled]="busy()">
          {{ busy() ? 'Signing in…' : 'Sign in' }}
        </button>
      </div>
    </form>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly form = inject(NonNullableFormBuilder).group({
    username: ['Naruto', Validators.required],
    password: ['', Validators.required],
  });

  async submit(): Promise<void> {
    if (this.form.invalid || this.busy()) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      const { username, password } = this.form.getRawValue();
      await this.auth.login(username, password);
      await this.router.navigateByUrl(this.safeReturnUrl());
    } catch (error) {
      this.error.set(errorText(error));
    } finally {
      this.busy.set(false);
    }
  }

  /** Only a path inside this app: "//evil.example" or "https://…" would be an open redirect. */
  private safeReturnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl') ?? '';
    return url.startsWith('/') && !url.startsWith('//') ? url : '/account';
  }
}

@Component({
  selector: 'app-account-page',
  template: `
    <p>
      Signed in as <strong class="user">{{ auth.user() }}</strong>
    </p>
    @if (me.value(); as profile) {
      <p class="muted me">GET api/me answered: {{ profile.name }}</p>
    } @else if (me.error()) {
      <p class="text-danger me">GET api/me failed</p>
    }
    <button type="button" class="btn-ghost logout" (click)="logout()">Log out</button>
  `,
})
export class AccountPage {
  protected readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  /** Sent with the Bearer token by the interceptor. */
  readonly me = httpResource<{ name: string }>(() => 'api/me');

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/');
  }
}

export const AUTH_ROUTES: Routes = [
  { path: '', component: PublicPage },
  { path: 'login', component: LoginPage },
  { path: 'account', component: AccountPage, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
