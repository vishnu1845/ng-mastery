import { Component, signal } from '@angular/core';
import { EXPERIMENTS, Outcome } from './experiments';

/** The same five experiments, done once with a Promise and once with an Observable. */
@Component({
  selector: 'app-promise-vs-observable-demo',
  styleUrl: './promise-vs-observable-demo.scss',
  templateUrl: './promise-vs-observable-demo.html',
})
export default class PromiseVsObservableDemo {
  protected readonly experiments = EXPERIMENTS;
  protected readonly outcomes = signal<Record<number, Outcome | 'running'>>({});

  protected async run(index: number): Promise<void> {
    this.outcomes.update((outcomes) => ({ ...outcomes, [index]: 'running' }));
    const outcome = await this.experiments[index].run();
    this.outcomes.update((outcomes) => ({ ...outcomes, [index]: outcome }));
  }

  protected async runAll(): Promise<void> {
    await Promise.all(this.experiments.map((_, index) => this.run(index)));
  }
}
