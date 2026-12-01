import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { retry, throwError, timer } from 'rxjs';

/** Only errors that might go away: no connection (0) or a server problem (5xx). */
function canRetry(error: unknown): boolean {
  return error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500);
}

/** Retries failed GETs up to 2 times, waiting 300 ms, then 600 ms. */
export const retryInterceptor: HttpInterceptorFn = (req, next) => {
  // ONLY SAFE REQUESTS: a retried POST could create the order twice
  if (req.method !== 'GET') return next(req);

  return next(req).pipe(
    retry({
      count: 2,
      delay: (error, retryCount) =>
        canRetry(error) ? timer(retryCount * 300) : throwError(() => error),
    }),
  );
};
