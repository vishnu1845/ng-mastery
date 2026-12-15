import { httpResource, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  isDevMode,
  resource,
  ResourceRef,
} from '@angular/core';
import { mockApiInterceptor } from '@core/mock-api/mock-api-interceptor';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { hmr } from '../../37-deferrable-views/_shared/network';
import { describeError, Lab, RecordingHandler, startLab } from '../_shared/error-lab';
import { Reviews } from './reviews';
import { StaleReviews } from './stale-reviews';
import { TodayMenu } from './today-menu';

const build = isDevMode() ? 'development' : 'production';
const onServe = hmr ? ' (ng serve with HMR: the chunk is part of the page, so it cannot fail)' : '';

/** A resource whose loader fails until `closed` is false. */
function kitchen(lab: Lab<unknown>, state: { closed: boolean }): ResourceRef<string | undefined> {
  return resource({
    loader: async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      if (state.closed) throw new Error('The kitchen is closed');
      return 'Miso ramen';
    },
    injector: lab.appRef.injector,
  });
}

/** Waits until the resource stops loading. */
async function settled(lab: Lab<unknown>, ref: { isLoading(): boolean }): Promise<void> {
  for (let i = 0; i < 50 && (i === 0 || ref.isLoading()); i++) await lab.settle(20);
}

async function inLab<T>(
  component: Parameters<typeof startLab<T>>[0],
  run: (lab: Lab<T>) => Promise<string>,
  handler: RecordingHandler = new RecordingHandler(),
): Promise<string> {
  const lab = await startLab(component, {
    handler,
    providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
  });
  try {
    return await run(lab);
  } finally {
    lab.destroy();
  }
}

// TEMPLATES THAT READ A FAILED RESOURCE

@Component({
  selector: 'app-unguarded-menu',
  template: '<p class="line">Today: {{ menu.value() }}</p>',
})
class UnguardedMenu {
  readonly menu = resource({
    loader: async () => {
      throw new Error('The kitchen is closed');
    },
  });
}

@Component({
  selector: 'app-bounded-menu',
  imports: [UnguardedMenu],
  template: `
    @boundary {
      <app-unguarded-menu />
    } @error {
      <p class="line">The menu is not available right now.</p>
    }
  `,
})
class BoundedMenu {}

@Component({
  selector: 'app-defer-with-error',
  imports: [StaleReviews],
  template: `
    @defer (on immediate) {
      <app-stale-reviews />
    } @error {
      <p class="line" data-state="error">The reviews could not load.</p>
    }
  `,
})
class DeferWithError {}

@Component({
  selector: 'app-defer-without-error',
  imports: [StaleReviews],
  template: `
    @defer (on immediate) {
      <app-stale-reviews />
    } @placeholder {
      <p class="line">Reviews</p>
    }
  `,
})
class DeferWithoutError {}

@Component({
  selector: 'app-defer-resource-errors-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, TodayMenu, Reviews],
  templateUrl: './defer-resource-errors-demo.html',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/error-lesson.scss',
  ],
})
export default class DeferResourceErrorsDemo {
  protected readonly cases: Case[] = [
    {
      code: 'resource({ loader }): the loader throws',
      run: () =>
        inLab(undefined, async (lab) => {
          const menu = kitchen(lab, { closed: true });
          await settled(lab, menu);
          return `status: ${menu.status()} · error(): ${describeError(menu.error())} · hasValue(): ${menu.hasValue()} · ErrorHandler got: ${lab.handler.errors.join(' | ') || 'nothing'}`;
        }),
    },
    {
      code: 'menu.value() while the status is error',
      run: () =>
        inLab(undefined, async (lab) => {
          const menu = kitchen(lab, { closed: true });
          await settled(lab, menu);
          try {
            return `returned ${String(menu.value())}`;
          } catch (error) {
            const sameCause = (error as Error).cause === menu.error();
            return `${build} build: threw ${describeError(error)} · error.cause is error(): ${sameCause}`;
          }
        }),
    },
    {
      code: 'the kitchen opens again, then menu.reload()',
      run: () =>
        inLab(undefined, async (lab) => {
          const state = { closed: true };
          const menu = kitchen(lab, state);
          await settled(lab, menu);
          state.closed = false;
          menu.reload();
          const during = `${menu.status()}, value() ${String(menu.value())}`;
          await settled(lab, menu);
          return `while reloading: ${during} · then: ${menu.status()}, value() ${menu.value()}`;
        }),
    },
    {
      code: "menu.set('Shoyu ramen') while the status is error",
      run: () =>
        inLab(undefined, async (lab) => {
          const menu = kitchen(lab, { closed: true });
          await settled(lab, menu);
          menu.set('Shoyu ramen');
          return `status: ${menu.status()} · error(): ${String(menu.error())} · value(): ${menu.value()}`;
        }),
    },
    {
      code: "httpResource(() => 'api/products/2?fail=404')",
      run: () =>
        inLab(undefined, async (lab) => {
          const product = httpResource<{ name: string }>(() => 'api/products/2?fail=404&delay=0', {
            injector: lab.appRef.injector,
          });
          await settled(lab, product);
          const error = product.error() as Error & { status?: number };
          return `status: ${product.status()} · error(): ${error.name} ${error.status} · hasValue(): ${product.hasValue()}`;
        }),
    },
    {
      code: '{{ menu.value() }} in a template, no guard',
      run: () =>
        inLab(UnguardedMenu, async (lab) => {
          await lab.settle(80);
          return `${build} build: ErrorHandler got: ${lab.handler.errors.join(' | ') || 'nothing'}`;
        }),
    },
    {
      code: 'the same template inside @boundary { … } @error { … }',
      run: () =>
        inLab(BoundedMenu, async (lab) => {
          await lab.settle(80);
          return `screen: ${lab.host.textContent?.trim()} · ErrorHandler calls: ${lab.handler.errors.length}`;
        }),
    },
    {
      code: '@if (menu.error()) … @else if (menu.hasValue()) …: the TodayMenu component',
      run: () =>
        inLab(TodayMenu, async (lab) => {
          lab.ref!.instance.closed = true;
          lab.ref!.instance.menu.reload();
          await settled(lab, lab.ref!.instance.menu);
          const screen = lab.host.querySelector('p')?.textContent?.trim();
          return `screen: ${screen} · ErrorHandler got: ${lab.handler.errors.join(' | ') || 'nothing'}`;
        }),
    },
    {
      code: '@defer { <app-stale-reviews /> } @error { … }: the chunk is gone',
      run: () =>
        inLab(DeferWithError, async (lab) => {
          await lab.settle(400);
          const shows = lab.host.querySelector('[data-state]') ? '@error' : 'the content';
          return `the block shows: ${shows} · ErrorHandler got: ${lab.handler.errors.join(' | ') || 'nothing'}${onServe}`;
        }),
    },
    {
      code: 'the same chunk, no @error block',
      run: () =>
        inLab(DeferWithoutError, async (lab) => {
          await lab.settle(400);
          return `the block shows: "${lab.host.textContent?.trim()}" · ErrorHandler got: ${lab.handler.errors.join(' | ') || 'nothing'}${onServe}`;
        }),
    },
  ];
}
