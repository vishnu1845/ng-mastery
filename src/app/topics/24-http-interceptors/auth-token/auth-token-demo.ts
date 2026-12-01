import { HttpInterceptorFn, withInterceptors } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { demoHttp, outcome } from '../_shared/demo-server';
import { authInterceptor } from './auth-interceptor';
import { AuthStore } from './auth-store';

// ❌ TRIES TO CHANGE THE REQUEST IN PLACE
const mutatingInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthStore).token();
  void req.headers.set('Authorization', `Bearer ${token}`); // returns a new HttpHeaders, thrown away
  return next(req);
};

interface LoginResponse {
  token: string;
  refreshToken: string;
}

/** Log in, then call a protected route with and without the auth interceptor. */
@Component({
  imports: [CaseList],
  selector: 'app-auth-token-demo',
  styleUrl: './auth-token-demo.scss',
  templateUrl: './auth-token-demo.html',
})
export default class AuthTokenDemo {
  private readonly store = new AuthStore();
  private readonly auth = { provide: AuthStore, useValue: this.store };

  // THREE CLIENTS: no interceptor, the auth interceptor, the broken one
  private readonly plain = demoHttp([], [this.auth]);
  private readonly withAuth = demoHttp([withInterceptors([authInterceptor])], [this.auth]);
  private readonly mutating = demoHttp([withInterceptors([mutatingInterceptor])], [this.auth]);

  protected readonly token = this.store.token;
  protected readonly loggingIn = signal(false);

  protected async login(): Promise<void> {
    this.loggingIn.set(true);
    const response = await firstValueFrom(
      this.plain.http.post<LoginResponse>('api/auth/login', {
        username: 'vishnu',
        password: 'angular',
      }),
    );
    this.store.token.set(response.token);
    this.loggingIn.set(false);
  }

  protected logout(): void {
    this.store.token.set(null);
  }

  protected readonly cases: Case[] = [
    {
      code: "http.get('api/me')   // no interceptor",
      run: () => outcome(this.plain.http.get('api/me')),
    },
    {
      code: "http.get('api/me')   // withInterceptors([authInterceptor])",
      run: () => outcome(this.withAuth.http.get('api/me')),
    },
    {
      code: "http.get('https://api.github.com/user')   // authInterceptor, another site",
      run: () => outcome(this.withAuth.http.get('https://api.github.com/user')),
    },
    {
      code: "req.headers.set('Authorization', …); return next(req);   // ❌ no clone",
      run: () => outcome(this.mutating.http.get('api/me')),
    },
  ];
}
