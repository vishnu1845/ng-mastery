import {
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  InjectionToken,
  isDevMode,
  Provider,
} from '@angular/core';
import {
  CheckoutArea,
  ConsoleTracker,
  CounterTracker,
  TrackButton,
  TrackLog,
  TRACKERS,
} from './trackers';

const NAMES = new InjectionToken<string[]>('NAMES');

/** Measures what the injector returns for a list of providers, or what it throws. */
function measure(env: EnvironmentInjector, providers: Provider[]): string {
  let injector: EnvironmentInjector | undefined;
  try {
    // Mistakes can fail here, while the injector reads its providers, or on get()
    injector = createEnvironmentInjector(providers, env);
    return JSON.stringify(injector.get(NAMES));
  } catch (error) {
    return `throws ${(error as Error).name}: "${(error as Error).message}"`;
  } finally {
    injector?.destroy();
  }
}

/** Trackers registered with multi: true, a child area with its own, and two rule checks. */
@Component({
  imports: [TrackButton, CheckoutArea],
  selector: 'app-multi-providers-demo',
  styleUrl: './multi-providers-demo.scss',
  templateUrl: './multi-providers-demo.html',
  providers: [
    TrackLog,
    { provide: TRACKERS, useClass: ConsoleTracker, multi: true },
    { provide: TRACKERS, useClass: CounterTracker, multi: true },
  ],
})
export default class MultiProvidersDemo {
  protected readonly log = inject(TrackLog);
  protected readonly devMode = isDevMode();
  private readonly env = inject(EnvironmentInjector);

  // THE RULES, measured on real injectors
  protected readonly rules = [
    {
      code: "{ provide: NAMES, useValue: ['a'] }\n{ provide: NAMES, useValue: ['b'] }",
      result: measure(this.env, [
        { provide: NAMES, useValue: ['a'] },
        { provide: NAMES, useValue: ['b'] },
      ]),
    },
    {
      code: "{ provide: NAMES, useValue: 'a', multi: true }\n{ provide: NAMES, useValue: 'b', multi: true }",
      result: measure(this.env, [
        { provide: NAMES, useValue: 'a', multi: true },
        { provide: NAMES, useValue: 'b', multi: true },
      ]),
    },
    {
      code: "{ provide: NAMES, useValue: 'a', multi: true }\n{ provide: NAMES, useValue: ['b'] }",
      result: measure(this.env, [
        { provide: NAMES, useValue: 'a', multi: true },
        { provide: NAMES, useValue: ['b'] },
      ]),
    },
    {
      code: "{ provide: NAMES, useValue: ['a'] }\n{ provide: NAMES, useValue: 'b', multi: true }",
      result: measure(this.env, [
        { provide: NAMES, useValue: ['a'] },
        { provide: NAMES, useValue: 'b', multi: true },
      ]),
    },
  ];
}
