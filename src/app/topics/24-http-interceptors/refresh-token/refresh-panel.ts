import { withInterceptors } from '@angular/common/http';
import { Component, computed, input, signal } from '@angular/core';
import { demoHttp, outcome } from '../_shared/demo-server';
import { AuthSession } from './auth-session';
import { naiveRefreshInterceptor, refreshInterceptor } from './refresh-interceptor';

/** Log in with an expired token, then send three requests at once. */
@Component({
  selector: 'app-refresh-panel',
  templateUrl: './refresh-panel.html',
  styleUrl: './refresh-panel.scss',
})
export class RefreshPanel {
  readonly kind = input.required<'shared' | 'naive'>();

  private readonly clients = {
    shared: demoHttp([withInterceptors([refreshInterceptor])], [AuthSession]),
    naive: demoHttp([withInterceptors([naiveRefreshInterceptor])], [AuthSession]),
  };
  private readonly client = computed(() => this.clients[this.kind()]);
  private readonly auth = computed(() => this.client().injector.get(AuthSession));

  protected readonly loggedIn = computed(() => this.auth().token() !== null);
  protected readonly refreshToken = computed(() => this.auth().refreshToken());
  protected readonly results = signal<string[]>([]);
  protected readonly received = computed(() => this.client().server.received());
  protected readonly refreshes = computed(
    () => this.received().filter((line) => line.includes('auth/refresh')).length,
  );
  protected readonly meCalls = computed(
    () => this.received().filter((line) => line.includes('api/me')).length,
  );

  // TTL -1: the access token is already expired, so the next request gets a 401
  protected async login(): Promise<void> {
    await this.auth().login(-1);
  }

  // AN EXPIRED TOKEN AND A BAD REFRESH TOKEN: the refresh itself fails
  protected async breakSession(): Promise<void> {
    await this.auth().login(-1);
    this.auth().refreshToken.set('stolen-token');
  }

  protected async loadThree(): Promise<void> {
    this.results.set(['…', '…', '…']);
    const requests = [0, 1, 2].map((index) =>
      outcome(this.client().http.get('api/me')).then((result) => {
        this.results.update((lines) => lines.map((line, i) => (i === index ? result : line)));
      }),
    );
    await Promise.all(requests);
  }
}
