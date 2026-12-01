import { httpResource } from '@angular/common/http';
import { Component, computed, inject, Injector, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { ResourcePanel } from '../_shared/resource-panel';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Checks the JSON at runtime: the generic <User> alone checks nothing. */
function toUser(raw: unknown): User {
  const user = raw as Partial<User>;
  if (typeof user?.id !== 'number' || typeof user.email !== 'string') {
    throw new Error('The response is not a user');
  }
  return user as User;
}

/** httpResource: a resource whose loader is an HttpClient GET. */
@Component({
  imports: [CaseList, ResourcePanel],
  selector: 'app-http-resource-demo',
  styleUrl: './http-resource-demo.scss',
  templateUrl: './http-resource-demo.html',
})
export default class HttpResourceDemo {
  private readonly injector = inject(Injector);

  // 1. A URL FROM SIGNALS: undefined means "don't load"
  protected readonly userId = signal<number | null>(null);
  protected readonly user = httpResource<User>(() => {
    const id = this.userId();
    return id === null ? undefined : `api/users/${id}`;
  });

  // 2. A REQUEST OBJECT, a default value, and the response headers
  protected readonly page = signal(0);
  protected readonly users = httpResource<User[]>(
    () => (this.page() ? { url: 'api/users', params: { page: this.page(), limit: 3 } } : undefined),
    { defaultValue: [] },
  );
  protected readonly total = computed(() => this.users.headers()?.get('X-Total-Count') ?? '…');

  protected readonly cases: Case[] = [
    {
      code: "httpResource.text(() => 'demo-data/not-json.txt')",
      run: () =>
        this.settle(
          httpResource.text(() => 'demo-data/not-json.txt', { injector: this.injector }),
          (value) => `a string: "${String(value).trim()}"`,
        ),
    },
    {
      code: "httpResource<User>(() => 'api/products/1')   // no check",
      run: () =>
        this.settle(
          httpResource<User>(() => 'api/products/1', { injector: this.injector }),
          (value) => `resolved, email is ${(value as User).email}: wrong data, no error`,
        ),
    },
    {
      code: "httpResource(() => 'api/products/1', { parse: toUser })",
      run: () =>
        this.settle(
          httpResource(() => 'api/products/1', { parse: toUser, injector: this.injector }),
          () => 'resolved',
        ),
    },
  ];

  /** Waits for a one-off resource to finish, describes it, then destroys it. */
  private async settle<T>(
    ref: ReturnType<typeof httpResource<T>>,
    describe: (value: T) => string,
  ): Promise<string> {
    for (let i = 0; i < 40 && ref.isLoading(); i++) await pause(50);
    const snap = ref.snapshot();
    ref.destroy();
    return snap.status === 'error'
      ? `status error: "${snap.error.message}"`
      : describe(snap.value as T);
  }
}
