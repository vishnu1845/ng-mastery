import { ChangeDetectionStrategy, Component, inject, PendingTasks, signal } from '@angular/core';

/** A component with the three kinds of change a zoneless test meets. */
@Component({
  selector: 'app-order-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="status">Status: {{ status() }}</p>
    <p class="note">Note: {{ note }}</p>
  `,
})
export class OrderStatus {
  private readonly pendingTasks = inject(PendingTasks);
  readonly status = signal('new');
  /** A plain field: changing it tells Angular nothing. */
  note = 'none';

  /** Saves the order on a "server" (a 200 ms timer Angular knows about). */
  save(): void {
    this.pendingTasks.run(async () => {
      this.status.set('saving');
      await new Promise((resolve) => setTimeout(resolve, 200));
      this.status.set('saved');
    });
  }
}
