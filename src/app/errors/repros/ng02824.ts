import {
  HttpClient,
  HttpErrorResponse,
  HttpEventType,
  HttpFeature,
  HttpFeatureKind,
  provideHttpClient,
  withXhr,
} from '@angular/common/http';
import { createEnvironmentInjector } from '@angular/core';
import { filter, firstValueFrom } from 'rxjs';
import { Repro, ReproPair } from './repro';

/**
 * Starts an upload that asks for progress. Stops (and cancels it) once it has been sent,
 * so no real server is needed. A failure before sending is rethrown as Angular's own error.
 */
function startUpload(...features: HttpFeature<HttpFeatureKind>[]): Repro {
  return async (env) => {
    const injector = createEnvironmentInjector([provideHttpClient(...features)], env);
    const events$ = injector
      .get(HttpClient)
      .post('upload', new Blob(['file']), { reportUploadProgress: true, observe: 'events' });
    try {
      await firstValueFrom(events$.pipe(filter((event) => event.type === HttpEventType.Sent)));
    } catch (error) {
      throw error instanceof HttpErrorResponse ? error.error : error;
    } finally {
      injector.destroy();
    }
  };
}

export default [
  {
    broken: startUpload(), // fetch, the default
    fixed: startUpload(withXhr()),
  },
] satisfies ReproPair[];
