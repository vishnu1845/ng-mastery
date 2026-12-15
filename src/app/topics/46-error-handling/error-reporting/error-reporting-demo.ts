import {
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
  isDevMode,
  Provider,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { Lab, startLab } from '../_shared/error-lab';
import { ErrorReport, ErrorReporter, REPORT_URL } from './error-reporter';

const build = isDevMode() ? 'development' : 'production';

/** What this site's server stored for one session. */
async function stored(session: string): Promise<ErrorReport[]> {
  return (await fetch(`/demo-session/errors?session=${session}`)).json();
}

/** A lab app whose ErrorHandler is the ErrorReporter. */
async function inLab(
  run: (reporter: ErrorReporter, lab: Lab<unknown>) => Promise<string>,
  providers: Provider[] = [],
  interceptors: HttpInterceptorFn[] = [],
): Promise<string> {
  const lab = await startLab(undefined, {
    providers: [
      provideHttpClient(withInterceptors(interceptors)),
      { provide: ErrorHandler, useClass: ErrorReporter },
      ...providers,
    ],
  });
  try {
    return await run(lab.appRef.injector.get(ErrorHandler) as ErrorReporter, lab);
  } finally {
    lab.destroy();
  }
}

/** "Error: The kitchen is closed ×3" */
const listed = (reports: ErrorReport[]) =>
  reports.map((report) => `${report.message} ×${report.count}`).join(', ') || 'nothing';

@Component({
  selector: 'app-error-reporting-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList],
  templateUrl: './error-reporting-demo.html',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/error-lesson.scss',
  ],
})
export default class ErrorReportingDemo {
  private lab: Lab<unknown> | null = null;
  private reporter: ErrorReporter | null = null;
  protected readonly waiting = signal(0);
  protected readonly server = signal<ErrorReport[]>([]);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(async () => {
      this.lab = await startLab(undefined, {
        providers: [provideHttpClient(), { provide: ErrorHandler, useClass: ErrorReporter }],
      });
      this.reporter = this.lab.appRef.injector.get(ErrorHandler) as ErrorReporter;
      destroyRef.onDestroy(() => {
        clearInterval(this.poll);
        this.lab?.destroy();
      });
    });
  }

  // WATCH: the reporter sends by itself after 1 s, so refresh both numbers until it has sent
  // (only while errors wait: a page that polls forever never goes quiet on the network)
  private poll: ReturnType<typeof setInterval> | undefined;

  private watch(): void {
    void this.refresh();
    this.poll ??= setInterval(() => {
      const sent = this.reporter?.waiting === 0;
      void this.refresh();
      if (sent) {
        clearInterval(this.poll);
        this.poll = undefined;
      }
    }, 500);
  }

  private async refresh(): Promise<void> {
    if (!this.reporter) return;
    this.waiting.set(this.reporter.waiting);
    this.server.set(await stored(this.reporter.session));
  }

  protected throwSame(): void {
    this.reporter?.handleError(new Error('The kitchen is closed'));
    this.watch();
  }

  protected throwOther(): void {
    this.reporter?.handleError(new TypeError('The menu has no price'));
    this.watch();
  }

  protected notFound(): void {
    this.reporter?.handleError(new HttpErrorResponse({ status: 404, url: 'api/products/99' }));
    this.watch();
  }

  protected readonly cases: Case[] = [
    {
      code: 'handleError() the same error 3 times and another once, then flush()',
      run: () =>
        inLab(async (reporter) => {
          for (let i = 0; i < 3; i++) reporter.handleError(new Error('The kitchen is closed'));
          reporter.handleError(new TypeError('The menu has no price'));
          const waiting = reporter.waiting;
          await reporter.flush();
          return `waiting before flush(): ${waiting} · the server stored: ${listed(await stored(reporter.session))}`;
        }),
    },
    {
      code: 'the fields of one report',
      run: () =>
        inLab(async (reporter) => {
          reporter.handleError(new Error('The kitchen is closed'));
          await reporter.flush();
          const [report] = await stored(reporter.session);
          return `${Object.keys(report).join(', ')} · release: ${report.release} · url: ${report.url}`;
        }),
    },
    {
      code: 'handleError() a 404, a 401 and a 500 HttpErrorResponse',
      run: () =>
        inLab(async (reporter) => {
          for (const status of [404, 401, 500]) {
            reporter.handleError(
              new HttpErrorResponse({ status, statusText: 'Server Error', url: 'api/products/2' }),
            );
          }
          await reporter.flush();
          return `the server stored: ${listed(await stored(reporter.session))}`;
        }),
    },
    {
      code: 'an interceptor that throws on every request, then flush()',
      run: () => {
        let calls = 0;
        const broken: HttpInterceptorFn = () => {
          calls++;
          throw new Error('The auth interceptor broke');
        };
        return inLab(
          async (reporter) => {
            reporter.handleError(new Error('The kitchen is closed'));
            const sent = await reporter.flush();
            return `interceptor calls: ${calls} · sent: ${sent} · the server stored: ${listed(await stored(reporter.session))}`;
          },
          [],
          [broken],
        );
      },
    },
    {
      code: "the report server answers 503 (REPORT_URL = '…/errors?down=1')",
      run: () =>
        inLab(
          async (reporter) => {
            reporter.handleError(new Error('The kitchen is closed'));
            let thrown = 'nothing';
            let sent = false;
            try {
              sent = await reporter.flush();
            } catch (error) {
              thrown = String(error);
            }
            return `flush() resolved: ${sent} · thrown: ${thrown} · waiting after: ${reporter.waiting}`;
          },
          [{ provide: REPORT_URL, useValue: '/demo-session/errors?down=1' }],
        ),
    },
    {
      code: "the tab closes before the 1 s timer: window 'pagehide'",
      run: () =>
        inLab(async (reporter, lab) => {
          reporter.handleError(new Error('Closed before sending'));
          lab.win.dispatchEvent(new Event('pagehide'));
          await new Promise((resolve) => setTimeout(resolve, 300));
          return `sendBeacon() sent it: the server stored: ${listed(await stored(reporter.session))}`;
        }),
    },
    {
      code: "the first line of an error's stack, as the server gets it",
      run: () =>
        inLab(async (reporter) => {
          reporter.handleError(new Error('The kitchen is closed'));
          await reporter.flush();
          const [report] = await stored(reporter.session);
          const frame = report.stack.split('\n')[1] ?? '';
          const file = frame.match(/\/([^/]+\.(?:js|ts|mjs))/)?.[1] ?? '?';
          const line = Number(frame.match(/:(\d+):\d+\)?$/)?.[1] ?? 0);
          return `${build} build: ${file}, line ${line}`;
        }),
    },
  ];
}
