import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

interface LoginAnswer {
  token: string;
  refreshToken: string;
  user: { name: string };
}

/**
 * Who is signed in. The token stays in memory (a signal), not in localStorage, where any
 * injected script could read it. A real backend would rather set an HttpOnly cookie.
 */
@Service()
export class AuthStore {
  private readonly http = inject(HttpClient);
  readonly token = signal<string | null>(null);
  readonly user = signal<string | null>(null);
  readonly loggedIn = computed(() => this.token() !== null);

  async login(username: string, password: string): Promise<void> {
    const answer = await firstValueFrom(
      this.http.post<LoginAnswer>('api/auth/login', { username, password }),
    );
    this.token.set(answer.token);
    this.user.set(answer.user.name);
  }

  logout(): void {
    this.token.set(null);
    this.user.set(null);
  }
}
