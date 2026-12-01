import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { finalize, tap } from 'rxjs';

/** Where the log lines go. In a real app: the console, or a monitoring service. */
@Injectable()
export class RequestLog {
  readonly lines = signal<string[]>([]);

  add(line: string): void {
    this.lines.update((lines) => [...lines, line]);
  }
}

/** Logs every request once it ends: method, URL, status and time taken. */
export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const log = inject(RequestLog);
  const started = performance.now();
  let status = 'cancelled';

  return next(req).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) status = String(event.status);
      },
      error: (error: HttpErrorResponse) => (status = `${error.status} error`),
    }),
    // FINALIZE runs on success, error and cancel
    finalize(() => {
      const ms = Math.round(performance.now() - started);
      log.add(`${req.method} ${req.urlWithParams} → ${status} in ${ms} ms`);
    }),
  );
};
