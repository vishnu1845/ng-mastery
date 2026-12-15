import { HttpBackend, HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DOCUMENT, ErrorHandler, Injectable, InjectionToken, inject } from '@angular/core';
import { Router } from '@angular/router';

/** One error, as the server stores it. Repeats of the same error only raise `count`. */
export interface ErrorReport {
  session: string;
  name: string;
  message: string;
  count: number;
  url: string;
  release: string;
  time: string;
  stack: string;
}

/** Where reports go, and which build sent them. */
export const REPORT_URL = new InjectionToken<string>('REPORT_URL', {
  factory: () => '/demo-session/errors',
});
export const RELEASE = '2026.12.15';

/** A 401 or 404 is an answer the app expects, not a bug: it is not reported. */
function isExpected(error: unknown): boolean {
  return error instanceof HttpErrorResponse && [401, 403, 404].includes(error.status);
}

/** Collects errors, groups repeats, and sends one batch at most once a second. */
@Injectable()
export class ErrorReporter implements ErrorHandler {
  // HttpBackend skips every interceptor: a broken interceptor can't break reporting (or loop)
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly url = inject(REPORT_URL);
  private readonly router = inject(Router, { optional: true });
  private readonly pending = new Map<string, ErrorReport>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** A random id per page load, so the server can group one visit. */
  readonly session = Math.random().toString(36).slice(2, 10);

  constructor() {
    // the tab is closing: send what is left, the browser keeps the beacon alive
    inject(DOCUMENT).defaultView?.addEventListener('pagehide', () => this.beacon());
  }

  /** How many different errors wait for the next batch. */
  get waiting(): number {
    return this.pending.size;
  }

  handleError(error: unknown): void {
    if (isExpected(error)) return;
    const {
      name = 'Error',
      message = String(error),
      stack = '',
    } = typeof error === 'object' && error !== null ? (error as Partial<Error>) : {};
    const key = `${name}: ${message}`;
    const same = this.pending.get(key);
    if (same) {
      same.count++;
    } else {
      this.pending.set(key, {
        session: this.session,
        name,
        message,
        count: 1,
        url: this.router?.url ?? '/',
        release: RELEASE,
        time: new Date().toISOString(),
        stack: stack.split('\n').slice(0, 4).join('\n'),
      });
    }
    this.timer ??= setTimeout(() => this.flush(), 1000);
  }

  /** Sends the batch now. A failed report is dropped: the handler must never throw. */
  flush(): Promise<boolean> {
    const batch = this.take();
    if (!batch.length) return Promise.resolve(true);
    return new Promise((resolve) => {
      this.http.post(this.url, batch).subscribe({
        next: () => resolve(true),
        error: () => resolve(false),
      });
    });
  }

  private beacon(): void {
    const batch = this.take();
    if (!batch.length) return;
    const body = new Blob([JSON.stringify(batch)], { type: 'application/json' });
    navigator.sendBeacon(this.url, body);
  }

  private take(): ErrorReport[] {
    clearTimeout(this.timer);
    this.timer = undefined;
    const batch = [...this.pending.values()];
    this.pending.clear();
    return batch;
  }
}
