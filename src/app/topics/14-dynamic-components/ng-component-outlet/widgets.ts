import { Component, Directive, inject, input, OnDestroy } from '@angular/core';
import { RunCounter } from '@shared/utils/run-counter';

/** DEMO ONLY: each widget counts when it is created and destroyed. */
@Directive()
abstract class Counted implements OnDestroy {
  protected abstract readonly key: string;
  private readonly counter = inject(RunCounter);

  constructor() {
    queueMicrotask(() => this.counter.add(`${this.key}.created`));
  }

  ngOnDestroy(): void {
    this.counter.add(`${this.key}.destroyed`);
  }
}

@Component({
  selector: 'app-weather-widget',
  styleUrl: './widgets.scss',
  template: `<p>🌤 {{ city() }}: 24°{{ unit() ?? '?' }}</p>`,
})
export class WeatherWidget extends Counted {
  protected readonly key = 'Weather';
  readonly city = input('Somewhere');
  readonly unit = input<string>();
}

@Component({
  selector: 'app-quote-widget',
  styleUrl: './widgets.scss',
  template: `<p>💬 "People's dreams never end." · {{ author() }}</p>`,
})
export class QuoteWidget extends Counted {
  protected readonly key = 'Quote';
  readonly author = input('Unknown');
}

@Component({
  selector: 'app-tasks-widget',
  styleUrl: './widgets.scss',
  template: `<p>✅ {{ done() }} of {{ total() }} tasks done</p>`,
})
export class TasksWidget extends Counted {
  protected readonly key = 'Tasks';
  readonly done = input(0);
  readonly total = input(0);
}
