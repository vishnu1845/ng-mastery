import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { User } from '@core/mock-api/mock-data';
import { filter, switchMap } from 'rxjs';
import { wait } from '../_shared/fake-api';

// user 1 is slow, the others are fast; 99 does not exist
const url = (id: number) => `api/users/${id}?delay=${id === 1 ? 900 : 200}`;

/** One "load the user by id" feature, written three ways, put through two scenarios. */
@Component({
  selector: 'app-vs-subscribe-demo',
  styleUrl: './vs-subscribe-demo.scss',
  templateUrl: './vs-subscribe-demo.html',
})
export default class VsSubscribeDemo {
  private readonly http = inject(HttpClient);
  protected readonly running = signal(false);

  // 1. MANUAL subscribe(): flags by hand, no cancelling
  protected readonly manualUser = signal<User | null>(null);
  protected readonly manualError = signal<string | null>(null);
  protected readonly manualLoading = signal(false);

  private loadManually(id: number): void {
    this.manualLoading.set(true);
    this.http.get<User>(url(id)).subscribe({
      next: (user) => {
        this.manualUser.set(user);
        this.manualError.set(null);
        this.manualLoading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.manualError.set(`${error.status}`);
        this.manualLoading.set(false);
      },
    });
  }

  protected readonly manualShown = computed(() =>
    this.manualError() ? `error ${this.manualError()}` : (this.manualUser()?.name ?? '…'),
  );

  // 2. toSignal + switchMap: cancels, but an error ends the stream
  protected readonly id = signal<number | null>(null);
  private readonly streamUser = toSignal(
    toObservable(this.id).pipe(
      filter((id) => id !== null),
      switchMap((id) => this.http.get<User>(url(id))),
    ),
  );
  protected readonly streamShown = computed(() => {
    try {
      return this.streamUser()?.name ?? '…';
    } catch {
      return 'error: the stream has ended';
    }
  });

  // 3. httpResource: status, cancelling and recovery built in
  protected readonly user = httpResource<User>(() => {
    const id = this.id();
    return id === null ? undefined : url(id);
  });
  protected readonly resourceShown = computed(() => {
    if (this.user.error()) return `error ${(this.user.error() as HttpErrorResponse).status}`;
    return this.user.value()?.name ?? '…';
  });

  /** Picks the ids in order, `gap` ms apart, on all three at once. */
  protected async run(ids: number[], gap: number): Promise<void> {
    this.running.set(true);
    for (const id of ids) {
      this.loadManually(id);
      this.id.set(id);
      await wait(gap);
    }
    await wait(1100);
    this.running.set(false);
  }
}
