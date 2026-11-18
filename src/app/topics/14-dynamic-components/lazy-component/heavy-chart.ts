import { Component, computed, input } from '@angular/core';

/**
 * Stands for a heavy component, like a chart library. Nothing imports this file directly:
 * the demo loads it with import(), so it ships in its own chunk.
 */
@Component({
  selector: 'app-heavy-chart',
  styleUrl: './heavy-chart.scss',
  template: `
    <svg viewBox="0 0 300 100" role="img" [attr.aria-label]="label()">
      <polyline [attr.points]="points()" />
    </svg>
    <p>{{ label() }}</p>
  `,
})
export class HeavyChart {
  readonly values = input<number[]>([]);
  readonly label = input('');

  protected readonly points = computed(() => {
    const values = this.values();
    const max = Math.max(...values, 1);
    const step = 300 / Math.max(values.length - 1, 1);
    return values.map((value, i) => `${i * step},${100 - (value / max) * 90}`).join(' ');
  });
}
