import {
  HttpInterceptorFn,
  httpResource,
  HttpResponse,
  withInterceptors,
} from '@angular/common/http';
import { Component, resource, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import { finalize, tap } from 'rxjs';
import { demoHttp } from '../../24-http-interceptors/_shared/demo-server';
import { fetchPerson, wait } from '../_shared/fake-api';

interface Counts {
  started: number;
  finished: number;
  aborted: number;
}

const ZERO: Counts = { started: 0, finished: 0, aborted: 0 };

/** Click three ids fast: what happens to the first two loads? */
@Component({
  selector: 'app-cancellation-demo',
  styleUrl: './cancellation-demo.scss',
  templateUrl: './cancellation-demo.html',
})
export default class CancellationDemo {
  // 1. A LOADER THAT PASSES abortSignal ON
  protected readonly withSignalId = signal<number | undefined>(undefined);
  protected readonly withSignal = signal<Counts>(ZERO);
  protected readonly polite = resource({
    params: () => this.withSignalId(),
    loader: async ({ params, abortSignal }) => {
      this.count(this.withSignal, 'started');
      abortSignal.addEventListener('abort', () => this.count(this.withSignal, 'aborted'));
      const person = await fetchPerson(params, abortSignal);
      this.count(this.withSignal, 'finished');
      return person;
    },
  });

  // 2. A LOADER THAT IGNORES IT: the work runs to the end
  protected readonly ignoreId = signal<number | undefined>(undefined);
  protected readonly ignoring = signal<Counts>(ZERO);
  protected readonly stubborn = resource({
    params: () => this.ignoreId(),
    loader: async ({ params }) => {
      this.count(this.ignoring, 'started');
      const person = await fetchPerson(params); // no abortSignal
      this.count(this.ignoring, 'finished');
      return person;
    },
  });

  // 3. httpResource: a cancelled load unsubscribes, so the HTTP request is cancelled
  protected readonly httpId = signal<number | undefined>(undefined);
  protected readonly http = signal<Counts>(ZERO);
  private readonly countRequests: HttpInterceptorFn = (req, next) => {
    this.count(this.http, 'started');
    let answered = false;
    return next(req).pipe(
      tap((event) => {
        if (event instanceof HttpResponse) answered = true;
      }),
      finalize(() => this.count(this.http, answered ? 'finished' : 'aborted')),
    );
  };
  private readonly client = demoHttp([withInterceptors([this.countRequests])]);
  protected readonly user = httpResource<User>(
    () => (this.httpId() ? `api/users/${this.httpId()}?delay=600` : undefined),
    { injector: this.client.injector },
  );

  private count(target: ReturnType<typeof signal<Counts>>, key: keyof Counts): void {
    target.update((counts) => ({ ...counts, [key]: counts[key] + 1 }));
  }

  /** Picks ids 1, 2, 3 with 100 ms between clicks, like an impatient user. */
  protected async clickThree(target: ReturnType<typeof signal<number | undefined>>): Promise<void> {
    for (const id of [1, 2, 3]) {
      target.set(id);
      await wait(100);
    }
  }
}
