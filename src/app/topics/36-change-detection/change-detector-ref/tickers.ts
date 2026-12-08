import {
  afterEveryRender,
  afterNextRender,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

/** A price in a plain field, a volume in a signal. */
@Component({
  selector: 'app-ticker',
  template: ` <p class="line" data-testid="price">price {{ price }} · volume {{ volume() }}</p> `,
  styleUrl: '../_shared/cd-lesson.scss',
})
export class Ticker {
  price = 100;
  readonly volume = signal(0);
  readonly cdr = inject(ChangeDetectorRef);
  /** Change detection runs of the whole app. */
  ticks = 0;

  constructor() {
    afterEveryRender(() => this.ticks++);
  }
}

/** A parent with its own plain field, around the ticker. */
@Component({
  selector: 'app-ticker-panel',
  imports: [Ticker],
  template: `
    <p class="line" data-testid="title">{{ title }}</p>
    <app-ticker />
  `,
  styleUrl: '../_shared/cd-lesson.scss',
})
export class TickerPanel {
  title = 'Ramen Inc.';
  readonly ticker = viewChild.required(Ticker);
}

// DETACHED: the price changes 10 times a second, the screen refreshes once a second
@Component({
  selector: 'app-live-ticker',
  template: `
    <p class="count" data-testid="live-price">{{ price }}</p>
    <p class="line">The field changes 10 times a second. The screen: once a second.</p>
  `,
  styleUrl: '../_shared/cd-lesson.scss',
})
export class LiveTicker {
  price = 100;

  constructor() {
    const cdr = inject(ChangeDetectorRef);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // out of change detection: nothing refreshes this view on its own any more
      cdr.detach();
      const prices = setInterval(() => (this.price += Math.round(Math.random() * 10) - 5), 100);
      const screen = setInterval(() => cdr.detectChanges(), 1000);
      destroyRef.onDestroy(() => {
        clearInterval(prices);
        clearInterval(screen);
      });
    });
  }
}
