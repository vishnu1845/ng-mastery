import {
  ApplicationRef,
  ComponentRef,
  NgZone,
  provideZoneChangeDetection,
  Type,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';

/** A second, tiny Angular app on the page that uses Zone.js, like apps made before v21. */
export interface ZoneApp<T> {
  appRef: ApplicationRef;
  zone: NgZone;
  ref: ComponentRef<T>;
  instance: T;
  host: HTMLElement;
  destroy(): void;
}

/** Is Zone.js on this page yet? */
export function zoneLoaded(): boolean {
  return typeof (globalThis as { Zone?: unknown }).Zone !== 'undefined';
}

/**
 * Loads Zone.js. It patches the page's timers, promises and events for good,
 * so this site loads it only when a Zone.js demo runs (reload the page to remove it).
 */
export function loadZone(): Promise<unknown> {
  return import('zone.js');
}

/**
 * Starts the Zone.js app with one root component.
 * Without `host` it renders off-screen. `eventCoalescing` merges change detection for one event.
 */
export async function startZoneApp<T>(
  type: Type<T>,
  options: { host?: HTMLElement; eventCoalescing?: boolean } = {},
): Promise<ZoneApp<T>> {
  await loadZone();
  const appRef = await createApplication({
    providers: [provideZoneChangeDetection({ eventCoalescing: options.eventCoalescing })],
  });
  const zone = appRef.injector.get(NgZone);
  const host = options.host ?? document.createElement('div');
  if (!options.host) {
    host.style.cssText = 'position:fixed;left:-9999px;top:0;width:300px';
    document.body.append(host);
  }
  const element = document.createElement('div');
  host.append(element);
  // Inside the zone, like a real bootstrap: listeners and timers made here start change detection
  const ref = zone.run(() => appRef.bootstrap(type, element));
  await appRef.whenStable();
  return {
    appRef,
    zone,
    ref,
    instance: ref.instance,
    host,
    destroy: () => {
      appRef.destroy();
      element.remove();
      if (!options.host) host.remove();
    },
  };
}

/** Waits for timers and events to finish. */
export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
