import { httpResource } from '@angular/common/http';
import { Component, inject, PendingTasks, signal } from '@angular/core';
import { Product } from '@core/mock-api/mock-data';

const later = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Three pieces of data that arrive late. Which ones make it into the server HTML? */
@Component({
  selector: 'app-sales-report',
  template: `
    <dl class="readout page-box">
      <dt>Plain setTimeout() (800 ms)</dt>
      <dd data-testid="plain">{{ plain() }}</dd>
      <dt>Inside pendingTasks.run() (300 ms)</dt>
      <dd data-testid="tracked">{{ tracked() }}</dd>
      <dt>httpResource() (600 ms API)</dt>
      <dd data-testid="http">
        {{ top.hasValue() ? top.value().length + ' products' : 'Loading…' }}
      </dd>
    </dl>
  `,
  styleUrl: '../_shared/ssr-lesson.scss',
})
export class SalesReport {
  protected readonly plain = signal('Loading…');
  protected readonly tracked = signal('Loading…');
  // HttpClient adds a pending task for each request by itself
  protected readonly top = httpResource<Product[]>(() => 'api/products?page=1&limit=5&delay=600');

  constructor() {
    // UNTRACKED: the server doesn't know about this timer, so it doesn't wait for it
    setTimeout(() => this.plain.set('Ready'), 800);

    // TRACKED: the app stays "unstable" until the function finishes, so the server waits
    inject(PendingTasks).run(async () => {
      await later(300);
      this.tracked.set('Ready');
    });
  }
}
