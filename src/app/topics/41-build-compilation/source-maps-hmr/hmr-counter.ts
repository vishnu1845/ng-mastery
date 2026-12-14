import { Component, signal } from '@angular/core';

/**
 * A counter with state. Run ng serve, click a few times, then edit the template below and save:
 * hot module replacement swaps the template and the count stays.
 */
@Component({
  selector: 'app-hmr-counter',
  template: `
    <p class="title">Rock Lee's push-ups</p>
    <button type="button" (click)="count.set(count() + 1)">Push-ups: {{ count() }}</button>
  `,
  styles: `
    .title {
      margin: 0 0 var(--space-2);
      font-weight: 600;
    }
  `,
})
export class HmrCounter {
  readonly count = signal(0);
}
