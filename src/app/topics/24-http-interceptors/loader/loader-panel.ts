import { withInterceptors } from '@angular/common/http';
import { Component, computed, effect, input, signal } from '@angular/core';
import { demoHttp } from '../_shared/demo-server';
import { FlagLoader, flagLoaderInterceptor, Loader, loaderInterceptor } from './loader';

const DELAYS = [300, 800, 1500];

/** Fires three requests at once and records when each finished and when the spinner hid. */
@Component({
  selector: 'app-loader-panel',
  templateUrl: './loader-panel.html',
  styleUrl: './loader-panel.scss',
})
export class LoaderPanel {
  readonly kind = input.required<'counter' | 'flag'>();

  protected readonly finished = signal<string[]>([]);
  protected readonly hiddenAt = signal<number | null>(null);
  private started = 0;

  private readonly counter = new Loader();
  private readonly flag = new FlagLoader();
  private readonly clients = {
    counter: demoHttp(
      [withInterceptors([loaderInterceptor])],
      [{ provide: Loader, useValue: this.counter }],
    ),
    flag: demoHttp(
      [withInterceptors([flagLoaderInterceptor])],
      [{ provide: FlagLoader, useValue: this.flag }],
    ),
  };

  protected readonly visible = computed(() =>
    this.kind() === 'counter' ? this.counter.visible() : this.flag.visible(),
  );

  constructor() {
    // WATCH THE SPINNER: note when it first turns off after a run starts
    effect(() => {
      if (!this.visible() && this.started && this.hiddenAt() === null) {
        this.hiddenAt.set(Math.round(performance.now() - this.started));
      }
    });
  }

  protected fire(): void {
    this.started = performance.now();
    this.hiddenAt.set(null);
    this.finished.set([]);
    for (const delay of DELAYS) {
      this.clients[this.kind()].http.get(`api/users?delay=${delay}`).subscribe(() => {
        const ms = Math.round(performance.now() - this.started);
        this.finished.update((lines) => [...lines, `${delay} ms request done at ${ms} ms`]);
      });
    }
  }
}
