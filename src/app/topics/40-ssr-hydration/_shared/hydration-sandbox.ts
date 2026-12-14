import {
  APP_ID,
  ApplicationRef,
  ComponentRef,
  EnvironmentProviders,
  provideZonelessChangeDetection,
  Provider,
  Type,
} from '@angular/core';
import { createApplication, provideClientHydration } from '@angular/platform-browser';

/** What a server sent for one component: its HTML and its hydration data (the `__nghData__` list). */
export interface ServerOutput {
  html: string;
  ngh: unknown[];
}

export interface Hydrated<T> {
  appRef: ApplicationRef;
  ref: ComponentRef<T>;
  instance: T;
  /** The host element, with the server HTML inside. */
  host: HTMLElement;
  /** The elements that were there before Angular started, to compare with what is there after. */
  before: Element[];
  /** Is the element now in the host the same node the server HTML created? */
  reused(selector: string): boolean;
  /** What Angular wrote to the console while it hydrated. */
  logged: string[];
  destroy(): void;
}

let apps = 0;

/** The comment the server puts in every page; Angular checks for it before it hydrates (NG0507). */
function ensureSsrMarker(): void {
  const marker = [...document.body.childNodes].some(
    (node) => node.nodeType === Node.COMMENT_NODE && node.textContent === 'nghm',
  );
  if (!marker) document.body.prepend(document.createComment('nghm'));
}

/**
 * A HYDRATION SANDBOX: puts server HTML in the page, then starts a second, tiny Angular app on it
 * with provideClientHydration(), like the browser does after SSR. Destroy it when done.
 */
export async function hydrate<T>(
  component: Type<T>,
  server: ServerOutput,
  options: { hydration?: boolean; providers?: (Provider | EnvironmentProviders)[] } = {},
): Promise<Hydrated<T>> {
  const { hydration = true, providers = [] } = options;
  const appId = `hydration-sandbox-${++apps}`;
  ensureSsrMarker();

  const state = document.createElement('script');
  state.id = `${appId}-state`;
  state.type = 'application/json';
  state.textContent = JSON.stringify({ __nghData__: server.ngh });

  // Off-screen box, plain host: error messages print the host, so it has no attributes to show
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:-9999px;top:0;width:300px';
  const host = document.createElement('div');
  // ngh="0": this host's hydration data is entry 0 of __nghData__ (no ngh: nothing to hydrate)
  if (hydration) host.setAttribute('ngh', '0');
  host.innerHTML = server.html;
  box.append(host);
  document.body.append(state, box);
  const before = [host, ...host.querySelectorAll('*')];

  const logged: string[] = [];
  const { error, warn } = console;
  const collect =
    (print: typeof console.error) =>
    (...args: unknown[]) => {
      logged.push(args.map((arg) => (arg instanceof Error ? arg.message : String(arg))).join(' '));
      print(...args);
    };
  console.error = collect(error);
  console.warn = collect(warn);

  let appRef: ApplicationRef | undefined;
  try {
    appRef = await createApplication({
      providers: [
        provideZonelessChangeDetection(),
        hydration ? provideClientHydration() : [],
        { provide: APP_ID, useValue: appId },
        ...providers,
      ],
    });
    const ref = appRef.bootstrap(component, host);
    await appRef.whenStable();
    const app = appRef;
    return {
      appRef: app,
      ref,
      instance: ref.instance,
      host,
      before,
      reused: (selector) => {
        const now = host.querySelector(selector);
        return now !== null && before.includes(now);
      },
      logged,
      destroy() {
        app.destroy();
        box.remove();
        state.remove();
      },
    };
  } catch (caught) {
    appRef?.destroy();
    box.remove();
    state.remove();
    throw caught;
  } finally {
    console.error = error;
    console.warn = warn;
  }
}
