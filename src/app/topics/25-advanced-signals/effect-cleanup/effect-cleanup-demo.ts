import { Component, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { TickerClean, TickerLeaky, TimerStats } from './ticker';

const SYMBOLS = ['INFY', 'TCS', 'WIPRO'];

/** The same ticker effect, with and without onCleanup. */
@Component({
  imports: [TickerLeaky, TickerClean],
  selector: 'app-effect-cleanup-demo',
  styleUrl: './effect-cleanup-demo.scss',
  templateUrl: './effect-cleanup-demo.html',
})
export default class EffectCleanupDemo {
  protected readonly symbols = SYMBOLS;
  protected readonly symbol = signal(SYMBOLS[0]);
  protected readonly shown = signal(false);

  protected readonly leakyStats = new TimerStats();
  protected readonly cleanStats = new TimerStats();

  private readonly leaky = viewChild(TickerLeaky);
  private readonly clean = viewChild(TickerClean);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.leakyStats.leaked.forEach(clearInterval));
  }

  protected stop(): void {
    this.leaky()?.stop();
    this.clean()?.stop();
  }
}
