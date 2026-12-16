import { APP_BASE_HREF, PlatformLocation } from '@angular/common';
import { MockPlatformLocation } from '@angular/common/testing';
import {
  ApplicationRef,
  Component,
  EnvironmentInjector,
  EnvironmentProviders,
  Provider,
  Service,
  signal,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import {
  provideRouter,
  Router,
  RouterFeatures,
  RouterOutlet,
  Routes,
  RouterStateSnapshot,
  TitleStrategy,
} from '@angular/router';

/** The root of a sandbox app: just an outlet. */
@Component({
  selector: 'app-sandbox-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class SandboxRoot {}

/** Keeps route titles here instead of changing this tab's title. */
@Service({ autoProvided: false })
export class SandboxTitle extends TitleStrategy {
  readonly title = signal<string | undefined>(undefined);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.title.set(this.buildTitle(snapshot));
  }
}

export interface Sandbox {
  readonly router: Router;
  /** The sandbox app's root injector, for reading its services. */
  readonly injector: EnvironmentInjector;
  /** The sandbox's address bar: a fake browser location, so this tab's URL never changes. */
  readonly address: MockPlatformLocation;
  /** The rendered app, for reading the DOM. */
  readonly host: HTMLElement;
  readonly title: () => string | undefined;
  /** Navigates and waits until the screen is updated. */
  go(url: string): Promise<boolean>;
  destroy(): void;
}

export interface SandboxOptions {
  features?: RouterFeatures[];
  providers?: (Provider | EnvironmentProviders)[];
  baseHref?: string;
}

/**
 * A second, tiny Angular app with its own Router, for experiments that would break the real one
 * (bad configs, other location strategies). It runs in a detached element and is destroyed after.
 */
export async function sandbox(routes: Routes, options: SandboxOptions = {}): Promise<Sandbox> {
  const baseHref = options.baseHref ?? '/';
  const app: ApplicationRef = await createApplication({
    providers: [
      provideRouter(routes, ...(options.features ?? [])),
      { provide: APP_BASE_HREF, useValue: baseHref },
      {
        provide: PlatformLocation,
        useFactory: () =>
          new MockPlatformLocation({ startUrl: 'http://shop.test/', appBaseHref: baseHref }),
      },
      { provide: TitleStrategy, useClass: SandboxTitle },
      ...(options.providers ?? []),
    ],
  });

  const host = document.createElement('div');
  host.appendChild(document.createElement('app-sandbox-root'));
  app.bootstrap(SandboxRoot, host.firstElementChild!);
  await app.whenStable();

  const router = app.injector.get(Router);
  const title = app.injector.get(TitleStrategy) as SandboxTitle;
  return {
    router,
    injector: app.injector,
    address: app.injector.get(PlatformLocation) as MockPlatformLocation,
    host,
    title: () => title.title(),
    go: async (url) => {
      const done = await router.navigateByUrl(url);
      await app.whenStable();
      return done;
    },
    destroy: () => app.destroy(),
  };
}

/** Runs one experiment in a fresh sandbox and always cleans up. */
export async function inSandbox<T>(
  routes: Routes,
  experiment: (box: Sandbox) => Promise<T>,
  options?: SandboxOptions,
): Promise<T> {
  const box = await sandbox(routes, options);
  try {
    return await experiment(box);
  } finally {
    box.destroy();
  }
}
