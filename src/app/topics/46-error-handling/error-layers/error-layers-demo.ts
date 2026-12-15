import {
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ErrorHandler,
  inject,
  Injector,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { defer, firstValueFrom } from 'rxjs';
import { mockApiInterceptor } from '@core/mock-api/mock-api-interceptor';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { describeError, Lab, RecordingHandler, startLab, textOf } from '../_shared/error-lab';
import { retryInterceptor } from './http-errors';
import { MenuApi } from './menu-api';
import { MENU_ROUTES, navigationErrors } from './menu-routes';

/**
 * The mock API, asked again on every subscribe, like a real server is. (The mock is an interceptor
 * that decides when it is called, so a retry would otherwise replay its first answer.)
 */
const freshMock: HttpInterceptorFn = (req, next) => {
  const injector = inject(Injector);
  return defer(() => runInInjectionContext(injector, () => mockApiInterceptor(req, next)));
};

/** A lab app whose HttpClient retries, counts the real attempts, then answers from the mock API. */
function httpLab(onAttempt: (url: string) => void): Promise<Lab<unknown>> {
  const count: HttpInterceptorFn = (req, next) =>
    defer(() => {
      onAttempt(req.url);
      return next(req);
    });
  return startLab(undefined, {
    providers: [provideHttpClient(withInterceptors([retryInterceptor, count, freshMock]))],
  });
}

/** Asks MenuApi for one dish in a fresh lab, and reports every layer. */
async function askMenu(url: string): Promise<string> {
  let attempts = 0;
  const lab = await httpLab(() => attempts++);
  try {
    const api = lab.appRef.injector.get(MenuApi);
    const dish = await firstValueFrom(api.dish(url));
    const handled = lab.handler.errors.join(' | ') || 'nothing';
    return `attempts: ${attempts} · the page got: ${dish} · problem: ${api.problem() || 'none'} · ErrorHandler got: ${handled}`;
  } finally {
    lab.destroy();
  }
}

/** Nothing catches it: toSignal() rethrows the error when the template reads it. */
@Component({
  selector: 'app-unguarded-dish',
  template: '<p>{{ dish()?.name }}</p>',
})
class UnguardedDish {
  readonly dish = toSignal(
    inject(HttpClient).get<{ name: string }>('api/products/2?fail=500&delay=0'),
  );
}

@Component({
  selector: 'app-error-layers-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList],
  templateUrl: './error-layers-demo.html',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/error-lesson.scss',
  ],
})
export default class ErrorLayersDemo {
  private lab: Lab<unknown> | null = null;
  protected readonly trace = signal<string[]>([]);
  protected readonly busy = signal(false);
  /** Each flaky call needs its own key, so it fails twice again. */
  private flakyCalls = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(async () => {
      this.lab = await httpLab((url) => this.note(`interceptor: attempt for ${url}`));
      destroyRef.onDestroy(() => this.lab?.destroy());
    });
  }

  private note(line: string): void {
    this.trace.update((lines) => [...lines, line]);
  }

  /** The live buttons: one GET through every layer, written down step by step. */
  protected async load(url: string): Promise<void> {
    if (!this.lab || this.busy()) return;
    this.busy.set(true);
    this.trace.set([]);
    const api = this.lab.appRef.injector.get(MenuApi);
    const dish = await firstValueFrom(api.dish(url));
    this.note(`service: ${api.problem() ? `caught it → "${api.problem()}"` : 'got the data'}`);
    this.note(`page shows: ${dish}`);
    this.busy.set(false);
  }

  protected flaky(): Promise<void> {
    return this.load(`api/products/2?flaky=2&key=live-${++this.flakyCalls}&delay=0`);
  }

  protected readonly cases: Case[] = [
    {
      code: "http.get('api/products/2?fail=500') with no retry and no catchError",
      run: async () => {
        const lab = await startLab(undefined, {
          providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
        });
        try {
          const http = lab.appRef.injector.get(HttpClient);
          await firstValueFrom(http.get('api/products/2?fail=500&delay=0'));
          return 'no error';
        } catch (error) {
          const e = error as HttpErrorResponse;
          return `${e.name} · status ${e.status} · ${e.message}`;
        } finally {
          lab.destroy();
        }
      },
    },
    {
      code: "menuApi.dish('…?fail=500'): the service's catchError",
      run: () => askMenu('api/products/2?fail=500&delay=0'),
    },
    {
      code: "menuApi.dish('…?flaky=2'): fails twice, then works",
      run: () => askMenu(`api/products/2?flaky=2&key=layers-${Date.now()}&delay=0`),
    },
    {
      code: "menuApi.dish('…?fail=404'): a 4xx is not retried",
      run: () => askMenu('api/products/2?fail=404&delay=0'),
    },
    {
      code: "menuApi.dish('…?fail=503'): fails every time",
      run: () => askMenu('api/products/2?fail=503&delay=0'),
    },
    {
      code: "router.navigateByUrl('/menu'): its resolver throws, no error handler",
      run: () => {
        const handler = new RecordingHandler();
        return inSandbox(
          MENU_ROUTES,
          async (box) => {
            let result: string;
            try {
              result = `resolved: ${await box.go('/menu')}`;
            } catch (error) {
              result = `rejected with ${describeError(error)}`;
            }
            const url = box.router.url;
            return `navigateByUrl() ${result} · url: ${url} · ErrorHandler got: ${handler.errors.join(' | ') || 'nothing'}`;
          },
          { providers: [{ provide: ErrorHandler, useValue: handler }] },
        );
      },
    },
    {
      code: "the same with withNavigationErrorHandler(() => new RedirectCommand(parseUrl('/oops')))",
      run: () =>
        inSandbox(
          MENU_ROUTES,
          async (box) => {
            const done = await box.go('/menu');
            await new Promise((resolve) => setTimeout(resolve, 50));
            return `navigateByUrl() resolved: ${done} · url: ${box.router.url} · screen: ${textOf(box.host, 'p')}`;
          },
          { features: [navigationErrors] },
        ),
    },
    {
      code: "toSignal(http.get('…?fail=500')) read by the template: no layer caught it",
      run: async () => {
        const lab = await startLab(UnguardedDish, {
          providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
        });
        try {
          await lab.settle(80);
          return `ErrorHandler got: ${lab.handler.errors.join(' | ') || 'nothing'}`;
        } finally {
          lab.destroy();
        }
      },
    },
  ];
}
