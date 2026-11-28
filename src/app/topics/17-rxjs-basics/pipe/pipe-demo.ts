import { Component, computed, signal } from '@angular/core';
import { filter, map, Observable, of, OperatorFunction, take } from 'rxjs';

interface Step {
  code: string;
  operator: OperatorFunction<number, number>;
}

interface Stage {
  code: string;
  values: number[];
}

/** of() is synchronous, so subscribing collects every value at once. */
function collect(source$: Observable<number>): number[] {
  const values: number[] = [];
  source$.subscribe((value) => values.push(value));
  return values;
}

/** Turn operators on and off, and see what each one lets through. */
@Component({
  selector: 'app-pipe-demo',
  styleUrl: './pipe-demo.scss',
  templateUrl: './pipe-demo.html',
})
export default class PipeDemo {
  private readonly numbers$ = of(1, 2, 3, 4, 5, 6, 7, 8);

  protected readonly steps: Step[] = [
    { code: 'filter((n) => n % 2 === 0)', operator: filter((n) => n % 2 === 0) },
    { code: 'map((n) => n * 10)', operator: map((n) => n * 10) },
    { code: 'take(2)', operator: take(2) },
  ];
  protected readonly enabled = signal<boolean[]>([true, true, false]);

  // THE PIPELINE: each operator takes an Observable and returns a new one
  protected readonly stages = computed<Stage[]>(() => {
    let current$ = this.numbers$;
    const stages = [{ code: 'numbers$', values: collect(current$) }];
    this.steps.forEach((step, index) => {
      if (!this.enabled()[index]) return;
      current$ = current$.pipe(step.operator);
      stages.push({ code: step.code, values: collect(current$) });
    });
    return stages;
  });

  protected readonly code = computed(() => {
    const used = this.steps.filter((_, index) => this.enabled()[index]).map((step) => step.code);
    return used.length ? `numbers$.pipe(\n  ${used.join(',\n  ')},\n)` : 'numbers$.pipe()';
  });

  protected toggle(index: number): void {
    this.enabled.update((enabled) => enabled.map((on, i) => (i === index ? !on : on)));
  }

  // LAZY: building the pipe runs nothing
  protected readonly calls = signal<number | null>(null);
  protected readonly sameObject = signal<boolean | null>(null);
  protected readonly subscribed = signal(false);
  private counted$?: Observable<number>;
  private count = 0;

  protected buildPipe(): void {
    this.count = 0;
    this.counted$ = this.numbers$.pipe(
      filter((n) => {
        this.count++;
        return n % 2 === 0;
      }),
    );
    this.sameObject.set((this.counted$ as Observable<number>) === this.numbers$);
    this.calls.set(this.count);
    this.subscribed.set(false);
  }

  protected subscribeToIt(): void {
    if (!this.counted$) return;
    collect(this.counted$);
    this.calls.set(this.count);
    this.subscribed.set(true);
  }
}
