import {
  AnimationCallbackEvent,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  MAX_ANIMATION_TIMEOUT,
  signal,
  Type,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { Toast } from './toast';

// PROBES: one element, one animation each, all 300 ms long

const PROBE_STYLES = `
  .box { width: 120px; height: 20px; background: currentColor; }
  .fade-in { animation: fade 300ms linear; }
  .fade-out { animation: fade 300ms linear reverse forwards; }
  .grow-in { animation: grow 300ms linear; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes grow { from { transform: scale(0.5); } }
`;

@Component({
  selector: 'app-enter-probe',
  template: `@if (shown()) {
    <p class="box" animate.enter="fade-in"></p>
  }`,
  styles: PROBE_STYLES,
})
class EnterProbe {
  readonly shown = signal(false);
}

@Component({
  selector: 'app-leave-probe',
  template: `@if (shown()) {
    <p class="box" animate.leave="fade-out"></p>
  }`,
  styles: PROBE_STYLES,
})
class LeaveProbe {
  readonly shown = signal(true);
}

@Component({
  selector: 'app-no-css-probe',
  template: `@if (shown()) {
    <p class="box" animate.leave="no-such-animation"></p>
  }`,
  styles: PROBE_STYLES,
})
class NoCssProbe {
  readonly shown = signal(true);
}

@Component({
  selector: 'app-function-probe',
  template: `@if (shown()) {
    <p class="box" (animate.leave)="slideOut($event)"></p>
  }`,
  styles: PROBE_STYLES,
})
class FunctionProbe {
  readonly shown = signal(true);
  calls = 0;

  /** The Web Animations API does the work; animationComplete() lets Angular remove the element. */
  slideOut(event: AnimationCallbackEvent): void {
    this.calls++;
    const animation = event.target.animate([{ transform: 'translateX(40px)', opacity: 0 }], 300);
    animation.finished.then(() => event.animationComplete());
  }
}

@Component({
  selector: 'app-forgot-probe',
  template: `@if (shown()) {
    <p class="box" (animate.leave)="forget()"></p>
  }`,
  styles: PROBE_STYLES,
  providers: [{ provide: MAX_ANIMATION_TIMEOUT, useValue: 300 }],
})
class ForgotProbe {
  readonly shown = signal(true);

  /** Never calls event.animationComplete(). */
  forget(): void {
    // nothing
  }
}

@Component({
  selector: 'app-nested-probe',
  template: `@if (shown()) {
    <div class="card"><p class="box" animate.leave="fade-out"></p></div>
  }`,
  styles: PROBE_STYLES,
})
class NestedProbe {
  readonly shown = signal(true);
}

@Component({
  selector: 'app-dynamic-probe',
  template: `@if (shown()) {
    <p class="box" [animate.enter]="kind()"></p>
  }`,
  styles: PROBE_STYLES,
})
class DynamicProbe {
  readonly shown = signal(false);
  readonly kind = signal('grow-in');
}

@Component({
  selector: 'app-enter-function-probe',
  template: `@if (shown()) {
    <p class="box" (animate.enter)="seen($event)"></p>
  }`,
  styles: PROBE_STYLES,
})
class EnterFunctionProbe {
  readonly shown = signal(false);
  readonly targets: string[] = [];

  seen(event: AnimationCallbackEvent): void {
    this.targets.push(`${event.target.tagName.toLowerCase()}.${event.target.className}`);
  }
}

// MEASURING

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/** Polls every frame until `done()` is true; returns the milliseconds it took. */
async function timeUntil(done: () => boolean, max = 6000): Promise<number> {
  const start = performance.now();
  while (!done()) {
    if (performance.now() - start > max) return Infinity;
    await frame();
  }
  return performance.now() - start;
}

/** "about 300 ms" when the time is in [low, high), the number otherwise. */
const about = (ms: number, low: number, high: number, label: string) =>
  ms >= low && ms < high ? label : `${Math.round(ms)} ms`;

interface Shows {
  shown: { set(value: boolean): void };
}

@Component({
  selector: 'app-animate-enter-leave-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, Toast],
  templateUrl: './animate-enter-leave-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class AnimateEnterLeaveDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);

  /** Mounts a probe in the real app, so the animation scheduler runs. */
  private probe<T extends Shows>(
    type: Type<T>,
    run: (probe: T, host: HTMLElement) => Promise<string>,
    env: EnvironmentInjector = this.env,
  ) {
    return measure(type, env, ({ instance, host }) => run(instance, host), { attach: true });
  }

  /** Changes `shown` and waits for Angular to render. */
  private async show<T extends Shows>(probe: T, value: boolean): Promise<void> {
    probe.shown.set(value);
    await this.appRef.whenStable();
  }

  protected readonly cases: Case[] = [
    {
      code: '<p animate.enter="fade-in"> appears (a 300 ms CSS animation)',
      run: () =>
        this.probe(EnterProbe, async (probe, host) => {
          await this.show(probe, true);
          const box = host.querySelector('.box')!;
          const during = box.classList.contains('fade-in');
          const ms = await timeUntil(() => !box.classList.contains('fade-in'));
          return `class fade-in right after the render: ${during} · removed after ${about(ms, 280, 600, 'the animation (about 300 ms)')}`;
        }),
    },
    {
      code: '<p animate.leave="fade-out"> leaves: @if turns false',
      run: () =>
        this.probe(LeaveProbe, async (probe, host) => {
          await this.show(probe, false);
          const box = host.querySelector('.box');
          const during = `in the DOM: ${!!box}, class fade-out: ${!!box?.classList.contains('fade-out')}`;
          const ms = await timeUntil(() => !host.querySelector('.box'));
          return `right after the render: ${during} · removed after ${about(ms, 280, 600, 'the animation (about 300 ms)')}`;
        }),
    },
    {
      code: 'animate.leave="no-such-animation": the class has no CSS',
      run: () =>
        this.probe(NoCssProbe, async (probe, host) => {
          await this.show(probe, false);
          const during = !!host.querySelector('.box');
          const ms = await timeUntil(() => !host.querySelector('.box'));
          return `in the DOM right after the render: ${during} · removed after ${about(ms, 0, 100, 'one frame')}`;
        }),
    },
    {
      code: '(animate.leave)="slideOut($event)": el.animate(…) then animationComplete()',
      run: () =>
        this.probe(FunctionProbe, async (probe, host) => {
          await this.show(probe, false);
          const ms = await timeUntil(() => !host.querySelector('.box'));
          return `slideOut() calls: ${probe.calls} · removed after ${about(ms, 280, 600, 'the animation (about 300 ms)')}`;
        }),
    },
    {
      code: "animationComplete() is never called, MAX_ANIMATION_TIMEOUT = 300 in the component's providers",
      run: () =>
        this.probe(ForgotProbe, async (probe, host) => {
          await this.show(probe, false);
          const ms = await timeUntil(() => !host.querySelector('.box'));
          return `removed after ${about(ms, 3950, 4600, 'the default timeout (about 4000 ms)')}: the component's provider is ignored`;
        }),
    },
    {
      code: 'the same, MAX_ANIMATION_TIMEOUT = 300 in an environment injector',
      run: () => {
        const env = createEnvironmentInjector(
          [{ provide: MAX_ANIMATION_TIMEOUT, useValue: 300 }],
          this.env,
        );
        return this.probe(
          ForgotProbe,
          async (probe, host) => {
            await this.show(probe, false);
            const ms = await timeUntil(() => !host.querySelector('.box'));
            return `removed after ${about(ms, 280, 600, 'the timeout (about 300 ms)')}`;
          },
          env,
        ).finally(() => env.destroy());
      },
    },
    {
      code: '@if removes a <div> whose child <p> has animate.leave',
      run: () =>
        this.probe(NestedProbe, async (probe, host) => {
          await this.show(probe, false);
          const card = !!host.querySelector('.card');
          const ms = await timeUntil(() => !host.querySelector('.card'));
          return `the div is still in the DOM: ${card} · removed after ${about(ms, 280, 600, 'the child animation (about 300 ms)')}`;
        }),
    },
    {
      code: '[animate.enter]="kind()": the class comes from a signal',
      run: () =>
        this.probe(DynamicProbe, async (probe, host) => {
          await this.show(probe, true);
          const first = host.querySelector('.box')!.className;
          await this.show(probe, false);
          probe.kind.set('fade-in');
          await this.show(probe, true);
          return `first: class="${first}" · after kind.set('fade-in'): class="${host.querySelector('.box')!.className}"`;
        }),
    },
    {
      code: '(animate.enter)="seen($event)": a function instead of a class',
      run: () =>
        this.probe(EnterFunctionProbe, async (probe) => {
          await this.show(probe, true);
          await frame();
          return `called: ${probe.targets.length} time(s) · event.target: ${probe.targets.join(', ')}`;
        }),
    },
  ];
}
