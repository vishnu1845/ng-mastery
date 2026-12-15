import { Component, input } from '@angular/core';

/** The data of a card did not arrive in time. */
export class TimeoutError extends Error {
  override readonly name = 'TimeoutError';
}

/** Throws while rendering when `broken` is true, like a card whose data has a bug. */
@Component({
  selector: 'app-weather-card',
  template: '<p class="card">Weather: {{ forecast() }}</p>',
})
export class WeatherCard {
  readonly broken = input(false);
  readonly text = input('Sunny, 24 °C');

  forecast(): string {
    if (this.broken()) throw new TypeError('Weather data is missing');
    return this.text();
  }
}

@Component({
  selector: 'app-ramen-card',
  template: '<p class="card">Ramen: {{ special() }}</p>',
})
export class RamenCard {
  /** 'type' throws a TypeError, 'timeout' a TimeoutError. */
  readonly broken = input<'no' | 'type' | 'timeout'>('no');

  special(): string {
    if (this.broken() === 'type') throw new TypeError('The special has no price');
    if (this.broken() === 'timeout') throw new TimeoutError('The kitchen did not answer');
    return 'Miso ramen, 800 ryo';
  }
}

@Component({
  selector: 'app-news-card',
  template: '<p class="card">News: {{ headline() }}</p>',
})
export class NewsCard {
  readonly broken = input(false);
  readonly text = input('Naruto opens a ramen shop');

  headline(): string {
    if (this.broken()) throw new TypeError('The headline is empty');
    return this.text();
  }
}
