import { Component, inject, signal } from '@angular/core';
import { FeedStats } from '../../17-rxjs-basics/subscribe-unsubscribe/price-feed';
import {
  PriceAsync,
  PriceManual,
  PriceNone,
  PriceTakeUntil,
  PriceTakeUntilDestroyed,
  PriceTakeUntilEarly,
  PriceToSignal,
} from './patterns';

type Pattern =
  'none' | 'manual' | 'takeUntil' | 'takeUntilEarly' | 'destroyed' | 'async' | 'toSignal';

interface Option {
  id: Pattern;
  label: string;
  code: string;
}

/** Show and hide a live price widget written seven ways, and count the feeds still running. */
@Component({
  imports: [
    PriceNone,
    PriceManual,
    PriceTakeUntil,
    PriceTakeUntilEarly,
    PriceTakeUntilDestroyed,
    PriceAsync,
    PriceToSignal,
  ],
  providers: [FeedStats],
  selector: 'app-unsubscribe-patterns-demo',
  styleUrl: './unsubscribe-patterns-demo.scss',
  templateUrl: './unsubscribe-patterns-demo.html',
})
export default class UnsubscribePatternsDemo {
  protected readonly stats = inject(FeedStats);
  protected readonly pattern = signal<Pattern>('none');
  protected readonly shown = signal(false);
  protected readonly timesShown = signal(0);

  protected readonly options: Option[] = [
    { id: 'none', label: '❌ nothing', code: 'feed$.subscribe(…)' },
    { id: 'manual', label: 'manual', code: 'destroyRef.onDestroy(() => sub.unsubscribe())' },
    { id: 'takeUntil', label: 'takeUntil, last', code: 'switchMap(…), takeUntil(this.destroy$)' },
    {
      id: 'takeUntilEarly',
      label: '❌ takeUntil, too early',
      code: 'takeUntil(this.destroy$), switchMap(…)',
    },
    { id: 'destroyed', label: 'takeUntilDestroyed', code: 'feed$.pipe(takeUntilDestroyed())' },
    { id: 'async', label: 'async pipe', code: '{{ feed$ | async }}' },
    { id: 'toSignal', label: 'toSignal', code: 'price = toSignal(feed$)' },
  ];

  protected pick(pattern: Pattern): void {
    this.shown.set(false);
    this.stats.stopAll();
    this.timesShown.set(0);
    this.pattern.set(pattern);
  }

  protected toggle(): void {
    if (!this.shown()) this.timesShown.update((count) => count + 1);
    this.shown.update((shown) => !shown);
  }

  protected codeOf(pattern: Pattern): string {
    return this.options.find((option) => option.id === pattern)?.code ?? '';
  }
}
