import { afterEveryRender, ChangeDetectionStrategy, Component, signal } from '@angular/core';

// A TIMER CHANGES A PLAIN FIELD: no signal, no markForCheck(). Who updates the screen?

@Component({
  selector: 'app-timer-eager',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- the old default, on purpose
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p class="count">{{ count }}</p>',
})
export class TimerEager {
  count = 0;
  /** Change detection runs of the whole app (ticks). */
  ticks = 0;

  constructor() {
    afterEveryRender(() => this.ticks++);
  }

  start(): void {
    setTimeout(() => this.count++, 0);
  }
}

/** The same, with the Angular 22 default: OnPush. */
@Component({
  selector: 'app-timer-on-push',
  template: '<p class="count">{{ count }}</p>',
})
export class TimerOnPush {
  count = 0;
  ticks = 0;

  constructor() {
    afterEveryRender(() => this.ticks++);
  }

  start(): void {
    setTimeout(() => this.count++, 0);
  }
}

/** The zoneless way: the timer sets a signal. */
@Component({
  selector: 'app-timer-signal',
  template: '<p class="count">{{ count() }}</p>',
})
export class TimerSignal {
  readonly count = signal(0);
  ticks = 0;

  constructor() {
    afterEveryRender(() => this.ticks++);
  }

  start(): void {
    setTimeout(() => this.count.update((count) => count + 1), 0);
  }
}

/** A promise instead of a timer: then() and a native async function. */
@Component({
  selector: 'app-promise-eager',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- the old default, on purpose
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p class="count">{{ count }}</p>',
})
export class PromiseEager {
  count = 0;
  ticks = 0;

  constructor() {
    afterEveryRender(() => this.ticks++);
  }

  startThen(): void {
    Promise.resolve().then(() => this.count++);
  }

  async startAwait(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    this.count++;
  }
}
