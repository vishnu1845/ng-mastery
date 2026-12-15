import { AnimationEvent } from '@angular/animations';
import {
  afterNextRender,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  createComponent,
  createEnvironmentInjector,
  DestroyRef,
  ElementRef,
  inject,
  EnvironmentProviders,
  ErrorHandler,
  isDevMode,
  Provider,
  signal,
  Type,
  viewChild,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { describeError, RecordingHandler } from '../../46-error-handling/_shared/error-lab';
import { LegacyToast, toastTrigger } from './legacy-toast';

const build = isDevMode() ? 'development' : 'production';

// PROBES: the same trigger, with and without [@.disabled]

@Component({
  selector: 'app-toast-probe',
  animations: [toastTrigger],
  template: `@if (shown()) {
    <p class="box" @toast (@toast.done)="done($event)">Goku</p>
  }`,
})
class ToastProbe {
  readonly shown = signal(false);
  readonly events: string[] = [];

  done(event: AnimationEvent): void {
    this.events.push(`${event.fromState} → ${event.toState}, ${event.totalTime} ms`);
  }
}

@Component({
  selector: 'app-disabled-probe',
  animations: [toastTrigger],
  template: `<div [@.disabled]="true">
    @if (shown()) {
      <p class="box" @toast (@toast.done)="done($event)">Goku</p>
    }
  </div>`,
})
class DisabledProbe extends ToastProbe {}

/** Its own class: a template that fails on its first render stays broken for later apps too. */
@Component({
  selector: 'app-no-providers-probe',
  animations: [toastTrigger],
  template: `@if (shown()) {
    <p class="box" @toast (@toast.done)="done($event)">Goku</p>
  }`,
})
class NoProvidersProbe extends ToastProbe {}

@Component({
  selector: 'app-route-probe',
  animations: [toastTrigger],
  template: `@if (shown()) {
    <p class="box" @toast (@toast.done)="done($event)">Goku</p>
  }`,
})
class RouteProbe extends ToastProbe {}

// MEASURING: every case runs in a small second app with its own providers

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

async function timeUntil(done: () => boolean, max = 3000): Promise<number> {
  const start = performance.now();
  while (!done()) {
    if (performance.now() - start > max) return Infinity;
    await frame();
  }
  return performance.now() - start;
}

const about = (ms: number, low: number, high: number, label: string) =>
  ms >= low && ms < high ? label : `${Math.round(ms)} ms`;

interface ProbeApp<T> {
  appRef: ApplicationRef;
  probe: T;
  host: HTMLElement;
  handler: RecordingHandler;
  show(value: boolean): Promise<void>;
}

async function probeApp<T extends ToastProbe>(
  component: Type<T>,
  providers: (Provider | EnvironmentProviders)[],
  run: (app: ProbeApp<T>) => Promise<string>,
): Promise<string> {
  const handler = new RecordingHandler();
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-9999px;top:0;width:300px';
  document.body.append(host);
  const appRef = await createApplication({
    providers: [{ provide: ErrorHandler, useValue: handler }, ...providers],
  });
  try {
    const ref = appRef.bootstrap(component, { hostElement: host });
    await appRef.whenStable();
    const probe = ref.instance;
    return await run({
      appRef,
      probe,
      host,
      handler,
      show: async (value) => {
        probe.shown.set(value);
        await appRef.whenStable();
      },
    });
  } finally {
    appRef.destroy();
    host.remove();
  }
}

@Component({
  selector: 'app-legacy-animations-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList],
  templateUrl: './legacy-animations-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class LegacyAnimationsDemo {
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  constructor() {
    const destroyRef = inject(DestroyRef);
    // THE LIVE TOAST: a second app, because the old engine needs its providers at the app's root
    afterNextRender(async () => {
      const appRef = await createApplication({ providers: [provideAnimationsAsync()] });
      appRef.bootstrap(LegacyToast, { hostElement: this.stage().nativeElement });
      destroyRef.onDestroy(() => appRef.destroy());
    });
  }

  protected readonly cases: Case[] = [
    {
      code: '[@toast] with no animation providers',
      run: () =>
        probeApp(NoProvidersProbe, [], async ({ show, host, handler }) => {
          let thrown = 'nothing';
          await show(true).catch((error) => (thrown = describeError(error)));
          const got =
            handler.errors.map((error) => error.split(' Please')[0]).join(' | ') || 'nothing';
          return `${build} build: ErrorHandler got: ${got} · thrown: ${thrown} · on screen: ${!!host.querySelector('.box')}`;
        }),
    },
    {
      code: 'provideAnimationsAsync(): :enter, 300 ms',
      run: () =>
        probeApp(ToastProbe, [provideAnimationsAsync()], async ({ show, host, probe }) => {
          await show(true);
          // the first animation waits for the animation code to download
          await timeUntil(() => !!host.querySelector('.box')?.getAnimations().length);
          const running = host.querySelector('.box')?.getAnimations().length ?? 0;
          await timeUntil(() => probe.events.length > 0);
          return `Web Animations running on the <p>: ${running} · (@toast.done): ${probe.events.join(', ')}`;
        }),
    },
    {
      code: 'provideAnimationsAsync(): :leave, 250 ms',
      run: () =>
        probeApp(ToastProbe, [provideAnimationsAsync()], async ({ show, host, probe }) => {
          await show(true);
          await timeUntil(() => probe.events.length > 0);
          await show(false);
          const during = !!host.querySelector('.box');
          const ms = await timeUntil(() => !host.querySelector('.box'));
          return `still in the DOM: ${during} · removed after ${about(ms, 230, 600, 'the animation (about 250 ms)')} · last (@toast.done): ${probe.events.at(-1)}`;
        }),
    },
    {
      code: "provideAnimationsAsync() in a route's providers, not the app's",
      run: async () => {
        const handler = new RecordingHandler();
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;left:-9999px;top:0;width:300px';
        document.body.append(host);
        const appRef = await createApplication({
          providers: [{ provide: ErrorHandler, useValue: handler }],
        });
        // what a route with providers: [provideAnimationsAsync()] does: a child environment injector
        const route = createEnvironmentInjector([provideAnimationsAsync()], appRef.injector);
        try {
          const ref = createComponent(RouteProbe, {
            environmentInjector: route,
            hostElement: host,
          });
          appRef.attachView(ref.hostView);
          ref.instance.shown.set(true);
          await appRef.whenStable();
          await new Promise((resolve) => setTimeout(resolve, 800));
          const box = host.querySelector('.box');
          return `on screen: ${!!box} · animations run: ${box?.getAnimations().length ?? 0} · (@toast.done) events: ${ref.instance.events.length} · ErrorHandler got: ${handler.errors.length || 'nothing'}`;
        } finally {
          route.destroy();
          appRef.destroy();
          host.remove();
        }
      },
    },
    {
      code: '<div [@.disabled]="true"> around the toast',
      run: () =>
        probeApp(DisabledProbe, [provideAnimationsAsync()], async ({ show, host, probe }) => {
          await show(true);
          await show(false);
          await new Promise((resolve) => setTimeout(resolve, 100));
          return `in the DOM after hiding: ${!!host.querySelector('.box')} · (@toast.done): ${probe.events.join(', ')}`;
        }),
    },
    {
      code: "provideAnimationsAsync('noop'): the same toast",
      run: () =>
        probeApp(ToastProbe, [provideAnimationsAsync('noop')], async ({ show, host, probe }) => {
          await show(true);
          await show(false);
          await new Promise((resolve) => setTimeout(resolve, 100));
          return `in the DOM after hiding: ${!!host.querySelector('.box')} · (@toast.done): ${probe.events.join(', ')}`;
        }),
    },
  ];
}
