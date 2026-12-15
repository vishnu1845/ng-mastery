import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { retry, throwError, timer } from 'rxjs';

/** LAYER 1, the interceptor: retries GET requests that failed on the server (5xx), twice. */
export const retryInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') return next(req); // never repeat a POST: it could pay twice
  return next(req).pipe(
    retry({
      count: 2,
      delay: (error: HttpErrorResponse, attempt) =>
        error.status >= 500 ? timer(100 * attempt) : throwError(() => error),
    }),
  );
};

/** One message per kind of failure, for people, not developers. */
export function messageFor(error: HttpErrorResponse): string {
  if (error.status === 0) return 'You seem to be offline. Check the connection.';
  if (error.status === 401) return 'Please log in again.';
  if (error.status === 403) return "You don't have access to this.";
  if (error.status === 404) return 'We could not find that.';
  if (error.status >= 500) return 'The kitchen had a problem. Try again soon.';
  return 'Something went wrong.';
}
