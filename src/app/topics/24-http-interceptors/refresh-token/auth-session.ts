import { HttpBackend, HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { finalize, firstValueFrom, map, Observable, shareReplay, tap } from 'rxjs';

interface Tokens {
  token: string;
  refreshToken: string;
}

/** The tokens, and the refresh call. */
@Injectable()
export class AuthSession {
  // NO INTERCEPTORS: built on HttpBackend, so the refresh call can't loop through the refresh interceptor
  private readonly http = new HttpClient(inject(HttpBackend));
  readonly token = signal<string | null>(null);
  readonly refreshToken = signal<string | null>(null);
  private refreshing$: Observable<string> | null = null;

  async login(ttlSeconds: number): Promise<void> {
    const tokens = await firstValueFrom(
      this.http.post<Tokens>(`api/auth/login?ttl=${ttlSeconds}`, {
        username: 'vishnu',
        password: 'angular',
      }),
    );
    this.token.set(tokens.token);
    this.refreshToken.set(tokens.refreshToken);
  }

  logout(): void {
    this.token.set(null);
    this.refreshToken.set(null);
  }

  /** ✅ One refresh call, shared by every request that is waiting for it. */
  refresh(): Observable<string> {
    this.refreshing$ ??= this.callRefresh().pipe(
      finalize(() => (this.refreshing$ = null)),
      shareReplay(1),
    );
    return this.refreshing$;
  }

  /** ❌ A new refresh call for every failed request. */
  refreshEachTime(): Observable<string> {
    return this.callRefresh();
  }

  private callRefresh(): Observable<string> {
    return this.http
      .post<{ token: string }>('api/auth/refresh?ttl=60', { refreshToken: this.refreshToken() })
      .pipe(
        map((response) => response.token),
        tap((token) => this.token.set(token)),
      );
  }
}
