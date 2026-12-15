import { Component, signal } from '@angular/core';
import { NewsCard, RamenCard, TimeoutError, WeatherCard } from './cards';

/** Each card has its own @boundary: one broken card shows a fallback, the others keep working. */
@Component({
  selector: 'app-dashboard',
  imports: [WeatherCard, RamenCard, NewsCard],
  template: `
    @boundary {
      <app-weather-card [broken]="weatherBroken()" [text]="weather()" />
    } @error (let error = $error; let reset = $reset) {
      <div class="callout fallback">
        <p class="card">The weather card failed: {{ error.message }}</p>
        <button type="button" (click)="retryWeather(reset)">Retry</button>
      </div>
    }

    @boundary {
      <app-ramen-card [broken]="ramenBroken()" />
    } @error (when isTimeout($error); let reset = $reset) {
      <div class="callout fallback">
        <p class="card">The ramen card is slow today. It will be back soon.</p>
        <button type="button" (click)="retryRamen(reset)">Retry</button>
      </div>
    } @error (let reset = $reset) {
      <div class="callout fallback">
        <p class="card">The ramen card is not available.</p>
        <button type="button" (click)="retryRamen(reset)">Retry</button>
      </div>
    }

    <app-news-card [broken]="newsBroken()" [text]="news()" />
  `,
})
export class Dashboard {
  readonly weatherBroken = signal(false);
  readonly ramenBroken = signal<'no' | 'type' | 'timeout'>('no');
  readonly newsBroken = signal(false);
  readonly weather = signal('Sunny, 24 °C');
  readonly news = signal('Naruto opens a ramen shop');

  protected isTimeout(error: unknown): boolean {
    return error instanceof TimeoutError;
  }

  /** The second try works (fresh data), then $reset renders the card again. */
  protected retryWeather(reset: () => void): void {
    this.weatherBroken.set(false);
    reset();
  }

  protected retryRamen(reset: () => void): void {
    this.ramenBroken.set('no');
    reset();
  }
}
