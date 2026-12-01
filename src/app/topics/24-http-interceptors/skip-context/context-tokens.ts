import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { AppShell } from '../error-handling/error-interceptor';
import { Loader } from '../loader/loader';

// THE TOKENS: false by default, so every request gets the normal behaviour
export const SKIP_LOADER = new HttpContextToken<boolean>(() => false);
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_LOADER)) return next(req); // a background request: no spinner
  const loader = inject(Loader);
  loader.show();
  return next(req).pipe(finalize(() => loader.hide()));
};

export const errorToastInterceptor: HttpInterceptorFn = (req, next) => {
  const shell = inject(AppShell);
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // THE PAGE SHOWS ITS OWN MESSAGE: no global toast
      if (!req.context.get(SKIP_ERROR_TOAST)) shell.toast(`Error ${error.status}`);
      return throwError(() => error);
    }),
  );
};
