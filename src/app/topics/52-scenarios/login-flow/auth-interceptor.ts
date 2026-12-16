import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthStore } from './auth-store';

/** Adds the token to our own API calls only, and signs out when the server says 401. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStore);
  const token = auth.token();
  const ours = req.url.startsWith('api/'); // never send the token to another site
  const sent =
    token && ours ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(sent).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && token) auth.logout();
      return throwError(() => error);
    }),
  );
};

/** Signed out? Go to /login and remember where the user wanted to go. */
export const authGuard: CanActivateFn = (_route, state) =>
  inject(AuthStore).loggedIn() ||
  inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
