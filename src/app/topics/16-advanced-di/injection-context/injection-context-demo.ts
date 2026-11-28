import { Component, effect, inject, Injector, runInInjectionContext, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Clock, injectStartTime } from './clock';

interface Case {
  code: string;
  run: () => string;
}

/** Every button runs from a click handler: outside any injection context. */
@Component({
  imports: [RouterLink],
  selector: 'app-injection-context-demo',
  styleUrl: './injection-context-demo.scss',
  templateUrl: './injection-context-demo.html',
})
export default class InjectionContextDemo {
  // FIELD INITIALIZERS: inside the injection context
  private readonly injector = inject(Injector);
  protected readonly fieldStart = injectStartTime();

  private readonly count = signal(0);

  protected readonly cases: Case[] = [
    {
      code: 'inject(Clock)',
      run: () => inject(Clock).startedAt,
    },
    {
      code: 'runInInjectionContext(this.injector, () => inject(Clock))',
      run: () => runInInjectionContext(this.injector, () => inject(Clock)).startedAt,
    },
    {
      code: 'this.injector.get(Clock)',
      run: () => this.injector.get(Clock).startedAt,
    },
    {
      code: 'injectStartTime()',
      run: () => injectStartTime(),
    },
    {
      code: 'effect(() => …)',
      run: () => {
        effect(() => this.count()).destroy();
        return 'effect created';
      },
    },
    {
      code: 'effect(() => …, { injector: this.injector })',
      run: () => {
        effect(() => this.count(), { injector: this.injector }).destroy();
        return 'effect created';
      },
    },
  ];

  protected readonly results = signal<Record<number, { ok: boolean; text: string }>>({});

  protected run(index: number): void {
    let result: { ok: boolean; text: string };
    try {
      result = { ok: true, text: this.cases[index].run() };
    } catch (error) {
      result = { ok: false, text: `threw ${(error as Error).message}` };
    }
    this.results.update((results) => ({ ...results, [index]: result }));
  }
}
