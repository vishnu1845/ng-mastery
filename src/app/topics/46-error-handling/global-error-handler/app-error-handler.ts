import {
  EnvironmentProviders,
  ErrorHandler,
  Injectable,
  inject,
  makeEnvironmentProviders,
  provideBrowserGlobalErrorListeners,
  signal,
} from '@angular/core';

/** The last errors the app caught, newest first, for a small list on screen. */
@Injectable({ providedIn: 'root' })
export class ErrorLog {
  private readonly list = signal<string[]>([]);
  readonly entries = this.list.asReadonly();

  add(message: string): void {
    this.list.update((list) => [message, ...list].slice(0, 6));
  }
}

/**
 * Every error Angular catches ends here: click handlers, templates, effects, lifecycle hooks,
 * and (with the global listeners) timers and promises nobody caught.
 */
@Injectable()
export class AppErrorHandler implements ErrorHandler {
  private readonly log = inject(ErrorLog);

  handleError(error: unknown): void {
    const message =
      typeof error === 'object' && error !== null && 'message' in error
        ? String(error.message)
        : String(error);
    this.log.add(message);
    // a real app also sends it to a server: see the "Report errors to a server" lesson
  }
}

/** app.config.ts: `providers: [provideErrorHandling(), …]` */
export function provideErrorHandling(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: AppErrorHandler },
  ]);
}
