import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, throwError } from 'rxjs';

/** Toasts and "navigation" the interceptor triggers. In a real app: a toast service and the Router. */
@Injectable()
export class AppShell {
  readonly toasts = signal<string[]>([]);
  readonly url = signal('/profile');

  toast(message: string): void {
    this.toasts.update((toasts) => [...toasts, message]);
  }

  navigate(url: string): void {
    this.url.set(url); // a real app: inject(Router).navigate([url])
  }
}

/** ✅ Reacts to errors every page has in common, then passes the error on. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const shell = inject(AppShell);
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) shell.navigate('/login');
      else if (error.status === 403) shell.toast('You do not have permission to do that.');
      else if (error.status === 0) shell.toast('You are offline.');
      else if (error.status >= 500) shell.toast('Server error. Please try again.');
      // RETHROW: the caller still gets the error (404 is left to the page)
      return throwError(() => error);
    }),
  );
};

/** ❌ Swallows the error: the caller gets neither a value nor an error. */
export const swallowingInterceptor: HttpInterceptorFn = (req, next) => {
  const shell = inject(AppShell);
  return next(req).pipe(
    catchError(() => {
      shell.toast('Something went wrong.');
      return EMPTY;
    }),
  );
};
