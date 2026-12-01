import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { AuthSession } from './auth-session';

function withToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
}

/** On a 401: get a new access token, then send the same request again, once. */
function refreshOn401(refresh: (auth: AuthSession) => Observable<string>): HttpInterceptorFn {
  return (req, next) => {
    const auth = inject(AuthSession);
    return next(withToken(req, auth.token())).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 401) return throwError(() => error);
        return refresh(auth).pipe(
          // THE REFRESH FAILED TOO: the session is over
          catchError((refreshError: unknown) => {
            auth.logout();
            return throwError(() => refreshError);
          }),
          switchMap((token) => next(withToken(req, token))),
        );
      }),
    );
  };
}

export const refreshInterceptor = refreshOn401((auth) => auth.refresh());
export const naiveRefreshInterceptor = refreshOn401((auth) => auth.refreshEachTime());
