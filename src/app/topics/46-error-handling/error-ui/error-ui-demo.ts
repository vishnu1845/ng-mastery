import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  createComponent,
  DestroyRef,
  ElementRef,
  ErrorDetails,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { describeError, Lab, RecordingHandler, startLab } from '../_shared/error-lab';
import { NewsCard, WeatherCard } from './cards';
import { Dashboard } from './dashboard';

// SMALL TEMPLATES for the edge cases

@Component({
  selector: 'app-no-fallback',
  imports: [NewsCard],
  template: `
    @boundary {
      <app-news-card [broken]="broken()" />
    }
    <p class="card">After the boundary</p>
  `,
})
class NoFallback {
  readonly broken = signal(false);
}

@Component({
  selector: 'app-click-inside',
  template: `
    @boundary {
      <button type="button" (click)="order()">Order</button>
    } @error {
      <p class="card">The order button failed</p>
    }
  `,
})
class ClickInside {
  order(): void {
    throw new Error('The kitchen is closed');
  }
}

@Component({
  selector: 'app-broken-fallback',
  imports: [WeatherCard],
  template: `
    @boundary {
      @boundary {
        <app-weather-card [broken]="broken()" />
      } @error (let error = $error) {
        <p class="card">Inner fallback: {{ $any(error).details.text }}</p>
      }
    } @error (let error = $error) {
      <p class="card">Outer fallback: {{ error.message }}</p>
    }
  `,
})
class BrokenFallback {
  readonly broken = signal(false);
}

@Component({ selector: 'app-broken-card', template: '<p class="card">Never shown</p>' })
class BrokenCard {
  constructor() {
    throw new Error('The card could not start');
  }
}

@Component({
  selector: 'app-constructor-inside',
  imports: [BrokenCard],
  template: `
    @boundary {
      <app-broken-card />
    } @error (let error = $error) {
      <p class="card">Fallback: {{ error.message }}</p>
    }
  `,
})
class ConstructorInside {}

/** Counts the two hooks apart: onViewError for view errors, handleError for the rest. */
class SplitHandler extends RecordingHandler {
  readonly views: { error: string; details: ErrorDetails }[] = [];

  override onViewError(error: Error, details: ErrorDetails): void {
    this.views.push({ error: describeError(error), details });
  }
}

/** The text of every card, in order. */
const cards = (lab: Lab<unknown>) =>
  [...lab.host.querySelectorAll('.card')].map((card) => card.textContent?.trim()).join(' / ');

async function inLab<T>(
  component: Parameters<typeof startLab<T>>[0],
  run: (lab: Lab<T>) => Promise<string>,
  handler: RecordingHandler = new RecordingHandler(),
): Promise<string> {
  const lab = await startLab(component, { handler });
  try {
    await lab.settle();
    return await run(lab);
  } finally {
    lab.destroy();
  }
}

@Component({
  selector: 'app-error-ui-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList],
  templateUrl: './error-ui-demo.html',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/error-lesson.scss',
  ],
})
export default class ErrorUiDemo {
  private readonly dashboardHost = viewChild.required<ElementRef<HTMLElement>>('board');
  private lab: Lab<Dashboard> | null = null;
  /** What the dashboard's ErrorHandler got. */
  protected readonly caught = signal<string[]>([]);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(async () => {
      const handler = new RecordingHandler();
      handler.listener = (text) => this.caught.update((list) => [text, ...list].slice(0, 5));
      this.lab = await startLab(Dashboard, { host: this.dashboardHost().nativeElement, handler });
      destroyRef.onDestroy(() => this.lab?.destroy());
    });
  }

  protected dashboard(): Dashboard | undefined {
    return this.lab?.ref?.instance;
  }

  protected fixAll(): void {
    const dashboard = this.dashboard();
    dashboard?.weatherBroken.set(false);
    dashboard?.ramenBroken.set('no');
    dashboard?.newsBroken.set(false);
  }

  protected readonly cases: Case[] = [
    {
      code: '@boundary around the weather card, then the card throws',
      run: () =>
        inLab(Dashboard, async (lab) => {
          lab.ref!.instance.weatherBroken.set(true);
          await lab.settle();
          return `${cards(lab)} · ErrorHandler got: ${lab.handler.errors.join(' | ')}`;
        }),
    },
    {
      code: "the fallback's Retry: weatherBroken.set(false), then $reset()",
      run: () =>
        inLab(Dashboard, async (lab) => {
          lab.ref!.instance.weatherBroken.set(true);
          await lab.settle();
          (lab.host.querySelector('.fallback button') as HTMLButtonElement).click();
          await lab.settle();
          return cards(lab);
        }),
    },
    {
      code: '@error (when isTimeout($error)) { … } @error { … }: a TimeoutError, then a TypeError',
      run: async () => {
        const seen: string[] = [];
        for (const kind of ['timeout', 'type'] as const) {
          seen.push(
            await inLab(Dashboard, async (lab) => {
              lab.ref!.instance.ramenBroken.set(kind);
              await lab.settle();
              return `${kind}: ${lab.host.querySelectorAll('.card')[1]?.textContent?.trim()}`;
            }),
          );
        }
        return seen.join(' · ');
      },
    },
    {
      code: 'the card is fixed (ramenBroken.set("no")), but nobody calls $reset()',
      run: () =>
        inLab(Dashboard, async (lab) => {
          lab.ref!.instance.ramenBroken.set('type');
          await lab.settle();
          lab.ref!.instance.ramenBroken.set('no');
          await lab.settle();
          return `still the fallback: ${lab.host.querySelectorAll('.card')[1]?.textContent?.trim()}`;
        }),
    },
    {
      code: 'the news card has no @boundary: it throws while the weather changes to Rain',
      run: () =>
        inLab(Dashboard, async (lab) => {
          lab.ref!.instance.newsBroken.set(true);
          lab.ref!.instance.weather.set('Rain, 12 °C');
          await lab.settle();
          const during = cards(lab);
          lab.ref!.instance.newsBroken.set(false);
          await lab.settle();
          return `${during} · ErrorHandler got: ${lab.handler.errors.join(' | ')} · after the fix: ${cards(lab)}`;
        }),
    },
    {
      code: '@boundary { … } with no @error block, then the card throws',
      run: () =>
        inLab(NoFallback, async (lab) => {
          lab.ref!.instance.broken.set(true);
          await lab.settle();
          return `${cards(lab)} · ErrorHandler got: ${lab.handler.errors.join(' | ')}`;
        }),
    },
    {
      code: '(click) inside a @boundary throws',
      run: () =>
        inLab(ClickInside, async (lab) => {
          lab.host.querySelector('button')!.click();
          await lab.settle();
          const fallback = lab.host.textContent?.includes('failed') ?? false;
          return `fallback shown: ${fallback} · ErrorHandler got: ${lab.handler.errors.join(' | ')}`;
        }),
    },
    {
      code: 'a child constructor throws inside a @boundary',
      run: () =>
        inLab(
          ConstructorInside,
          async (lab) => `${cards(lab)} · ErrorHandler got: ${lab.handler.errors.join(' | ')}`,
        ),
    },
    {
      code: 'the inner @error block itself throws: nested boundaries',
      run: () =>
        inLab(BrokenFallback, async (lab) => {
          lab.ref!.instance.broken.set(true);
          await lab.settle();
          await lab.settle();
          return cards(lab);
        }),
    },
    {
      code: 'class AppErrorHandler { handleError(e) {…}  onViewError(e, details) {…} }',
      run: () => {
        const handler = new SplitHandler();
        return inLab(
          Dashboard,
          async (lab) => {
            lab.ref!.instance.weatherBroken.set(true);
            await lab.settle();
            const { details } = handler.views[0];
            return (
              `onViewError calls: ${handler.views.length} · handleError calls: ${handler.errors.length}` +
              ` · details.boundary.type is Dashboard: ${details.boundary?.type === Dashboard}` +
              ` · details.declarationType is WeatherCard: ${details.declarationType === WeatherCard}`
            );
          },
          handler,
        );
      },
    },
    {
      code: 'createComponent(WeatherCard, { environmentInjector, onError })',
      run: () =>
        inLab(undefined, async (lab) => {
          const seen: string[] = [];
          const ref = createComponent(WeatherCard, {
            environmentInjector: lab.appRef.injector,
            onError: (error) => seen.push(describeError(error)),
          });
          ref.setInput('broken', true);
          ref.changeDetectorRef.detectChanges();
          ref.destroy();
          return `onError got: ${seen.join(' | ') || 'nothing'} · ErrorHandler got: ${lab.handler.errors.join(' | ') || 'nothing'}`;
        }),
    },
  ];
}
