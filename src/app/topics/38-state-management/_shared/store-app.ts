import { HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  EnvironmentProviders,
  ProviderToken,
  Provider,
  Type,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { mockApiInterceptor } from '@core/mock-api/mock-api-interceptor';

/** A throwaway app for one experiment: its own root injector (so its own stores) and an HTTP log. */
export interface StoreApp {
  readonly appRef: ApplicationRef;
  /** Something from the app's root injector: a store, a service, `Store`, `Actions`. */
  get<T>(token: ProviderToken<T>): T;
  /** Shows a component in the app (off-screen) and runs its first change detection. */
  mount<T>(type: Type<T>): ComponentRef<T>;
  /** Waits until the app is stable: requests answered, the screen updated. */
  settle(): Promise<void>;
  /** "GET api/products" for every HTTP request the app sent. */
  readonly requests: string[];
}

/** Starts a small app with these providers (plus HttpClient and the mock API), runs, destroys it. */
export async function inStoreApp<R>(
  providers: (Provider | EnvironmentProviders)[],
  run: (app: StoreApp) => R | Promise<R>,
): Promise<R> {
  const requests: string[] = [];
  const log: HttpInterceptorFn = (req, next) => {
    requests.push(`${req.method} ${req.urlWithParams}`);
    return next(req);
  };
  const appRef = await createApplication({
    providers: [provideHttpClient(withInterceptors([log, mockApiInterceptor])), ...providers],
  });
  const app: StoreApp = {
    appRef,
    requests,
    get: (token) => appRef.injector.get(token),
    mount: (type) => {
      const ref = createComponent(type, {
        environmentInjector: appRef.injector,
        hostElement: document.createElement('div'),
      });
      appRef.attachView(ref.hostView);
      ref.changeDetectorRef.detectChanges();
      return ref;
    },
    settle: () => appRef.whenStable(),
  };
  try {
    return await run(app);
  } finally {
    appRef.destroy();
  }
}

/** The text a mounted component shows, with spaces tidied. */
export function textOf(ref: ComponentRef<unknown>): string {
  return (ref.location.nativeElement as HTMLElement).textContent!.replace(/\s+/g, ' ').trim();
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** "1 request", "2 requests". */
export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
