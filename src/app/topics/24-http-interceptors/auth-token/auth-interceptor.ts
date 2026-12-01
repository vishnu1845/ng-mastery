import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStore } from './auth-store';

/** Adds "Authorization: Bearer <token>" to requests for our own API. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthStore).token();

  // ONLY OUR API: never send the token to another site
  if (!token || !req.url.startsWith('api/')) return next(req);

  // REQUESTS ARE IMMUTABLE: clone with the new header
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
