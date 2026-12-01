import { DestroyRef, inject, Injectable, OnInit, signal, Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

/** Counts the subscriptions that are open right now. */
@Injectable({ providedIn: 'root' })
export class FeedCounter {
  readonly open = signal(0);

  /** A stream that never ends: it only counts who is subscribed. */
  readonly feed$ = new Observable<never>(() => {
    this.open.update((n) => n + 1);
    return () => this.open.update((n) => n - 1);
  });
}

// 1. ✅ IN THE CONSTRUCTOR: an injection context
@Component({ selector: 'app-in-constructor', template: '<span class="mono">subscribed</span>' })
export class InConstructor {
  constructor() {
    inject(FeedCounter).feed$.pipe(takeUntilDestroyed()).subscribe();
  }
}

// 2. ❌ IN ngOnInit WITHOUT A DestroyRef: not an injection context
@Component({ selector: 'app-in-on-init', template: '<span class="mono">{{ status() }}</span>' })
export class InOnInit implements OnInit {
  private readonly counter = inject(FeedCounter);
  protected readonly status = signal('…');

  ngOnInit(): void {
    try {
      this.counter.feed$.pipe(takeUntilDestroyed()).subscribe();
      this.status.set('subscribed');
    } catch (error) {
      this.status.set(`threw ${(error as Error).message.split(':')[0]}`);
    }
  }
}

// 3. ✅ IN ngOnInit WITH THE DestroyRef
@Component({ selector: 'app-with-ref', template: '<span class="mono">subscribed</span>' })
export class WithDestroyRef implements OnInit {
  private readonly counter = inject(FeedCounter);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.counter.feed$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }
}

// 4. A SERVICE PROVIDED BY THE COMPONENT: destroyed with it
@Injectable()
export class ComponentScopedPoller {
  constructor() {
    inject(FeedCounter).feed$.pipe(takeUntilDestroyed()).subscribe();
  }
}

@Component({
  selector: 'app-scoped-service',
  providers: [ComponentScopedPoller],
  template: '<span class="mono">subscribed</span>',
})
export class ScopedService {
  protected readonly poller = inject(ComponentScopedPoller);
}

// 5. A ROOT SERVICE: lives as long as the app
@Injectable({ providedIn: 'root' })
export class RootPoller {
  constructor() {
    inject(FeedCounter).feed$.pipe(takeUntilDestroyed()).subscribe();
  }
}

@Component({ selector: 'app-root-service', template: '<span class="mono">subscribed</span>' })
export class RootService {
  protected readonly poller = inject(RootPoller);
}
