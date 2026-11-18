import { Component, signal, Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';

interface Download {
  file: string;
  kb: string;
}

/** Downloads a component's code only when the button is clicked, and lists what was downloaded. */
@Component({
  selector: 'app-lazy-component-demo',
  imports: [NgComponentOutlet],
  styleUrl: './lazy-component-demo.scss',
  templateUrl: './lazy-component-demo.html',
})
export default class LazyComponentDemo {
  protected readonly chart = signal<Type<unknown> | null>(null);
  protected readonly loading = signal(false);
  protected readonly clicks = signal<{ click: number; downloads: Download[] }[]>([]);
  protected readonly views = [12, 30, 22, 48, 41, 66, 58, 90, 74, 120];

  protected async load(): Promise<void> {
    this.loading.set(true);
    const seen = performance.getEntriesByType('resource').length;

    // LAZY: the browser fetches this file now, the first time only
    const { HeavyChart } = await import('./heavy-chart');
    this.chart.set(HeavyChart);

    this.loading.set(false);
    this.clicks.update((clicks) => [
      ...clicks,
      { click: clicks.length + 1, downloads: scriptsSince(seen) },
    ]);
  }

  protected remove(): void {
    this.chart.set(null);
  }
}

/** DEMO ONLY: JavaScript files the browser downloaded since the given point. */
function scriptsSince(seen: number): Download[] {
  return performance
    .getEntriesByType('resource')
    .slice(seen)
    .filter((entry) => /\.m?js(\?|$)/.test(entry.name))
    .map((entry) => ({
      file: entry.name.split('/').pop()!.split('?')[0],
      kb: ((entry as PerformanceResourceTiming).encodedBodySize / 1024).toFixed(1),
    }));
}
