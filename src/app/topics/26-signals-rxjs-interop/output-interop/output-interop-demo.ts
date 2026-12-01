import {
  Component,
  createComponent,
  EnvironmentInjector,
  inject,
  InjectionToken,
  Injector,
  output,
  signal,
} from '@angular/core';
import { outputFromObservable, outputToObservable } from '@angular/core/rxjs-interop';
import { defer, interval, Observable } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { Stopwatch } from './stopwatch';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// THE PROBE: a component whose outputs come from an Observable we control
const SOURCE = new InjectionToken<Observable<number>>('SOURCE');

@Component({ selector: 'app-probe', template: '' })
class Probe {
  readonly ticks = outputFromObservable(inject(SOURCE));
  readonly saved = output<string>();
}

/** outputFromObservable() and outputToObservable(), measured. */
@Component({
  imports: [CaseList, Stopwatch],
  selector: 'app-output-interop-demo',
  styleUrl: './output-interop-demo.scss',
  templateUrl: './output-interop-demo.html',
})
export default class OutputInteropDemo {
  private readonly injector = inject(Injector);
  private readonly env = inject(EnvironmentInjector);

  protected readonly shown = signal(false);
  protected readonly ticks = signal(0);
  protected readonly laps = signal<number[]>([]);

  protected toggle(): void {
    if (!this.shown()) {
      this.ticks.set(0);
      this.laps.set([]);
    }
    this.shown.update((shown) => !shown);
  }

  /** Creates a Probe with the given source, off the page. */
  private probe(source$: Observable<number>) {
    const elementInjector = Injector.create({
      providers: [{ provide: SOURCE, useValue: source$ }],
      parent: this.injector,
    });
    return createComponent(Probe, {
      environmentInjector: this.env,
      elementInjector,
      hostElement: document.createElement('div'),
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'ticks = outputFromObservable(source$);\n// two parents listen to (ticks)',
      run: () => {
        let subscriptions = 0;
        const source$ = defer(() => {
          subscriptions++;
          return interval(1000);
        });
        const ref = this.probe(source$);
        const a = ref.instance.ticks.subscribe(() => undefined);
        const b = ref.instance.ticks.subscribe(() => undefined);
        a.unsubscribe();
        b.unsubscribe();
        ref.destroy();
        return `source$ was subscribed ${subscriptions} times: one per listener`;
      },
    },
    {
      code: 'ticks = outputFromObservable(interval(100));\n// listen 350 ms, destroy the component, wait 350 ms',
      run: async () => {
        const ref = this.probe(interval(100));
        let received = 0;
        ref.instance.ticks.subscribe(() => received++);
        await pause(350);
        const before = received;
        ref.destroy();
        await pause(350);
        return `${before} ticks before destroy, ${received - before} after: it stops with the component`;
      },
    },
    {
      code: "outputToObservable(probe.saved).subscribe(…);\nprobe.saved.emit('draft'); then destroy",
      run: () => {
        const ref = this.probe(interval(1000));
        const events: string[] = [];
        outputToObservable(ref.instance.saved).subscribe({
          next: (value) => events.push(`next("${value}")`),
          complete: () => events.push('complete'),
        });
        ref.instance.saved.emit('draft');
        ref.destroy();
        return events.join(', ');
      },
    },
  ];
}
