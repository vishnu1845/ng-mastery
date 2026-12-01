import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { User } from '@core/mock-api/mock-data';
import { finalize, interval, map, take } from 'rxjs';
import { ResourcePanel } from '../_shared/resource-panel';

/** rxResource: the loader returns an Observable instead of a Promise. */
@Component({
  imports: [ResourcePanel],
  selector: 'app-rx-resource-demo',
  styleUrl: './rx-resource-demo.scss',
  templateUrl: './rx-resource-demo.html',
})
export default class RxResourceDemo {
  private readonly http = inject(HttpClient);

  // 1. ONE VALUE: an HTTP call
  protected readonly userId = signal<number | null>(null);
  protected readonly user = rxResource({
    params: () => {
      const id = this.userId();
      return id === null ? undefined : { id };
    },
    stream: ({ params }) => this.http.get<User>(`api/users/${params.id}`),
  });

  // 2. MANY VALUES: every emission becomes the new value
  protected readonly symbol = signal<string | undefined>(undefined);
  protected readonly emissions = signal(0);
  protected readonly stopped = signal(0);
  protected readonly price = rxResource({
    params: () => this.symbol(),
    stream: ({ params }) =>
      interval(400).pipe(
        take(5),
        map((n) => {
          this.emissions.update((count) => count + 1);
          return `${params} ₹${2400 + n * 7}`;
        }),
        finalize(() => this.stopped.update((count) => count + 1)), // unsubscribed or done
      ),
  });
}
