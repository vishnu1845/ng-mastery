import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { clockOf } from '@shared/utils/clock';

/** The time left for a task of the mock interview. It stops when the task is solved. */
@Component({
  selector: 'app-countdown',
  host: { role: 'timer', '[class.is-over]': 'left() === 0 && !solved()' },
  template: `
    @if (solved()) {
      Solved in {{ clock(spent()) }}
    } @else if (left()) {
      {{ clock(left()) }} left
    } @else {
      Time is up. Finish it anyway.
    }
  `,
  styles: `
    :host {
      font-variant-numeric: tabular-nums;
    }

    :host(.is-over) {
      color: var(--warning);
    }
  `,
})
export class Countdown {
  readonly minutes = input.required<number>();
  readonly solved = input.required<boolean>();

  protected readonly clock = clockOf;
  protected readonly spent = signal(0);
  protected readonly left = computed(() => Math.max(0, this.minutes() * 60 - this.spent()));

  constructor() {
    let timer: ReturnType<typeof setInterval>;
    afterNextRender(() => {
      const start = Date.now();
      timer = setInterval(() => {
        if (!this.solved()) this.spent.set(Math.round((Date.now() - start) / 1000));
      }, 1000);
    });
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
