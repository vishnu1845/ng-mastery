import {
  HttpClient,
  HttpErrorResponse,
  HttpFeature,
  HttpFeatureKind,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
  withXhr,
} from '@angular/common/http';
import { createEnvironmentInjector, DestroyRef, EnvironmentInjector, inject } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';

/**
 * A second HttpClient with its own provideHttpClient() setup, made inside the demo.
 * The app's own HttpClient uses the fetch backend and the mock API interceptor.
 * Call it in an injection context (a field or the constructor).
 */
export function localHttpClient(
  options: { xhr?: boolean; interceptors?: HttpInterceptorFn[] } = {},
): HttpClient {
  const features: HttpFeature<HttpFeatureKind>[] = [withInterceptors(options.interceptors ?? [])];
  if (options.xhr) features.push(withXhr());
  const injector = createEnvironmentInjector(
    [provideHttpClient(...features)],
    inject(EnvironmentInjector),
  );
  inject(DestroyRef).onDestroy(() => injector.destroy());
  return injector.get(HttpClient);
}

/** Resolves with the value, or with the HttpErrorResponse when the request fails. */
export function settle<T>(request$: Observable<T>): Promise<T | HttpErrorResponse> {
  return firstValueFrom(request$).catch((error: unknown) => {
    if (error instanceof HttpErrorResponse) return error;
    throw error;
  });
}

/** "404 Not Found"-style summary of a failed request. */
export function describeError(error: HttpErrorResponse): string {
  return `status ${error.status}, message "${error.message}"`;
}

/** A relative URL made absolute against the page, as the browser will send it. */
export function absolute(url: string): string {
  return new URL(url, document.baseURI).href;
}
