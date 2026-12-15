import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ErrorHandler,
  inject,
  provideBrowserGlobalErrorListeners,
  signal,
  viewChild,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { Lab, startLab, textOf } from '../_shared/error-lab';
import { ErrorLog, provideErrorHandling } from './app-error-handler';
import { BrokenStart, RamenShop } from './ramen-shop';

/** Runs one experiment in a fresh lab and always cleans up. */
async function inLab<T, R>(
  component: Parameters<typeof startLab<T>>[0],
  run: (lab: Lab<T>) => Promise<R>,
  options?: Parameters<typeof startLab<T>>[1],
): Promise<R> {
  const lab = await startLab(component, options);
  try {
    return await run(lab);
  } finally {
    lab.destroy();
  }
}

/** What the lab's handler got, or "nothing". */
const got = (lab: Lab<unknown>) => lab.handler.errors.join(' | ') || 'nothing';

@Component({
  selector: 'app-global-error-handler-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList],
  templateUrl: './global-error-handler-demo.html',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/error-lesson.scss',
  ],
})
export default class GlobalErrorHandlerDemo {
  private readonly shopHost = viewChild.required<ElementRef<HTMLElement>>('shop');
  private lab: Lab<RamenShop> | null = null;
  /** What AppErrorHandler caught in the live shop. */
  protected readonly caught = signal<readonly string[]>([]);

  constructor() {
    const destroyRef = inject(DestroyRef);
    // the shop is a second app, started in the browser only, with provideErrorHandling()
    afterNextRender(async () => {
      this.lab = await startLab(RamenShop, {
        host: this.shopHost().nativeElement,
        providers: [provideErrorHandling()],
      });
      const log = this.lab.appRef.injector.get(ErrorLog);
      this.lab.appRef.injector.get(DestroyRef).onDestroy(() => this.caught.set([]));
      // copy the shop's log into this page whenever it changes
      const timer = setInterval(() => this.caught.set(log.entries()), 100);
      destroyRef.onDestroy(() => {
        clearInterval(timer);
        this.lab?.destroy();
      });
    });
  }

  /** Errors thrown outside Angular: only the global listeners bring them to the handler. */
  protected timer(): void {
    this.lab?.inWindow("setTimeout(() => { throw new Error('The delivery timer broke') })");
  }

  protected promise(): void {
    this.lab?.inWindow("Promise.reject(new Error('The payment was refused'))");
  }

  protected readonly cases: Case[] = [
    {
      code: "new ErrorHandler().handleError(new Error('Ramen is cold'))",
      run: () => {
        // the default handler only prints: catch what it prints, without printing it
        const printed: string[] = [];
        const original = console.error;
        console.error = (...args: unknown[]) => printed.push(args.map(String).join(', '));
        try {
          new ErrorHandler().handleError(new Error('Ramen is cold'));
        } finally {
          console.error = original;
        }
        return `console.error got: ${printed.join(' | ')}`;
      },
    },
    {
      code: '(click)="order()" throws, clicked twice',
      run: () =>
        inLab(RamenShop, async (lab) => {
          for (let i = 0; i < 2; i++) {
            lab.host.querySelector('button')!.click();
            await lab.settle();
          }
          const screen = textOf(lab.host, 'p');
          return `the handler got: ${got(lab)} · the app kept working: ${screen.includes('orders: 2')}`;
        }),
    },
    {
      code: '{{ menu() }} throws, while the dish changes to Miso ramen',
      run: () =>
        inLab(RamenShop, async (lab) => {
          await lab.settle();
          const shop = lab.ref!.instance;
          shop.broken.set(true);
          shop.dish.set('Miso ramen');
          await lab.settle();
          const during = textOf(lab.host, 'p').split(' · ')[0];
          shop.broken.set(false);
          await lab.settle();
          const after = textOf(lab.host, 'p').split(' · ')[0];
          return `the handler got: ${got(lab)} · on screen: "${during}" · after the fix: "${after}"`;
        }),
    },
    {
      code: 'effect(() => { if (price() < 0) throw … }), then price.set(-1)',
      run: () =>
        inLab(RamenShop, async (lab) => {
          await lab.settle();
          lab.ref!.instance.price.set(-1);
          await lab.settle();
          return `the handler got: ${got(lab)}`;
        }),
    },
    {
      code: 'ngOnInit() throws while the app starts',
      run: () =>
        inLab(BrokenStart, async (lab) => {
          await lab.settle();
          return `the handler got: ${got(lab)} · the app still started: ${textOf(lab.host, 'p') === 'Started'}`;
        }),
    },
    {
      code: 'setTimeout(() => { throw … }): without, then with provideBrowserGlobalErrorListeners()',
      run: async () => {
        const results: string[] = [];
        for (const listen of [false, true]) {
          const providers = listen ? [provideBrowserGlobalErrorListeners()] : [];
          results.push(
            await inLab(
              undefined,
              async (lab) => {
                // without Angular's listener the browser would print "Uncaught": keep it quiet here
                lab.win.addEventListener('error', (event) => event.preventDefault());
                lab.inWindow("setTimeout(() => { throw new Error('The delivery timer broke') })");
                await lab.settle(60);
                return `${listen ? 'with' : 'without'}: ${got(lab)}`;
              },
              { providers },
            ),
          );
        }
        return results.join(' · ');
      },
    },
    {
      code: 'Promise.reject(…) nobody catches: without, then with the listeners',
      run: async () => {
        const results: string[] = [];
        for (const listen of [false, true]) {
          const providers = listen ? [provideBrowserGlobalErrorListeners()] : [];
          results.push(
            await inLab(
              undefined,
              async (lab) => {
                lab.win.addEventListener('unhandledrejection', (event) => event.preventDefault());
                lab.inWindow("Promise.reject(new Error('The payment was refused'))");
                await lab.settle(60);
                return `${listen ? 'with' : 'without'}: ${got(lab)}`;
              },
              { providers },
            ),
          );
        }
        return results.join(' · ');
      },
    },
    {
      code: '{ provide: ErrorHandler, useClass: AppErrorHandler }, then a click throws',
      run: () =>
        inLab(
          RamenShop,
          async (lab) => {
            const printed: unknown[] = [];
            const original = console.error;
            console.error = (...args: unknown[]) => printed.push(args);
            try {
              lab.host.querySelector('button')!.click();
              await lab.settle();
            } finally {
              console.error = original;
            }
            const log = lab.appRef.injector.get(ErrorLog).entries();
            return `ErrorLog: ${log.join(' | ')} · console.error calls: ${printed.length}`;
          },
          { providers: [provideErrorHandling()] },
        ),
    },
  ];
}
