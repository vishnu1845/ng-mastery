import { Component, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';

// AN EVENT BUS: any component can send, any component can listen
@Injectable()
export class NotificationBus {
  // Private: only the bus can call next()
  private readonly events = new Subject<string>();

  // Public: read-only, no next() on it
  readonly events$ = this.events.asObservable();

  notify(message: string): void {
    this.events.next(message);
  }
}

// SENDS: knows nothing about who listens
@Component({
  selector: 'app-save-button',
  template: `<button type="button" (click)="save()">Save draft</button>`,
})
export class SaveButton {
  private readonly bus = inject(NotificationBus);
  private saves = 0;

  protected save(): void {
    this.saves++;
    this.bus.notify(`Draft saved (#${this.saves})`);
  }
}

// LISTENS: shows the last message
@Component({
  selector: 'app-toast',
  template: `<p class="toast mono" role="status">{{ last() ?? 'No messages yet' }}</p>`,
  styles: '.toast { margin: 0; font-size: var(--fs-sm); }',
})
export class Toast {
  protected readonly last = signal<string | null>(null);

  constructor() {
    const subscription = inject(NotificationBus).events$.subscribe((message) =>
      this.last.set(message),
    );
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
}

// LISTENS TOO: counts them
@Component({
  selector: 'app-bell',
  template: `<p class="bell mono">🔔 {{ count() }}</p>`,
  styles: '.bell { margin: 0; font-size: var(--fs-sm); }',
})
export class Bell {
  protected readonly count = signal(0);

  constructor() {
    const subscription = inject(NotificationBus).events$.subscribe(() =>
      this.count.update((count) => count + 1),
    );
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
}
