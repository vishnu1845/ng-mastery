import { Component, inject, signal } from '@angular/core';
import { CleanPrice, FeedStats, LeakyPrice } from './price-feed';

/** Show and hide a price widget, and count the feeds that are still running. */
@Component({
  imports: [LeakyPrice, CleanPrice],
  providers: [FeedStats],
  selector: 'app-subscribe-unsubscribe-demo',
  styleUrl: './subscribe-unsubscribe-demo.scss',
  templateUrl: './subscribe-unsubscribe-demo.html',
})
export default class SubscribeUnsubscribeDemo {
  protected readonly stats = inject(FeedStats);
  protected readonly cleanUp = signal(false);
  protected readonly shown = signal(false);
  protected readonly timesShown = signal(0);

  protected toggle(): void {
    if (!this.shown()) this.timesShown.update((count) => count + 1);
    this.shown.update((shown) => !shown);
  }

  protected pick(cleanUp: boolean): void {
    this.shown.set(false);
    this.stats.stopAll();
    this.timesShown.set(0);
    this.cleanUp.set(cleanUp);
  }
}
