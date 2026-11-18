import { Component, inject, input, OnDestroy, output } from '@angular/core';
import { RunCounter } from '@shared/utils/run-counter';

export type ToastKind = 'success' | 'error';

/** A small notification. The demo creates it from TypeScript, never from a template. */
@Component({
  selector: 'app-toast',
  styleUrl: './toast.scss',
  host: { '[class]': 'kind()', role: 'status' },
  template: `
    <span>{{ message() }}</span>
    <button type="button" class="btn-ghost" aria-label="Close" (click)="closed.emit()">✕</button>
  `,
})
export class Toast implements OnDestroy {
  private readonly counter = inject(RunCounter);
  readonly message = input('');
  readonly kind = input<ToastKind>('success');
  readonly closed = output();

  constructor() {
    this.counter.add('created');
  }

  ngOnDestroy(): void {
    this.counter.add('destroyed');
  }
}
