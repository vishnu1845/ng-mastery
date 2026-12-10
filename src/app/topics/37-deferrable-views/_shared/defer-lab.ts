import { ApplicationRef, createComponent, EnvironmentInjector, Type } from '@angular/core';

/** Where the lab puts the component while it measures. */
export type Place = 'off-screen' | 'in-view' | 'below-fold';

// IN VIEW, BUT INVISIBLE: IntersectionObserver checks the position, not the opacity
const PLACES: Record<Place, string> = {
  'off-screen': 'left:-9999px;top:0',
  'in-view': 'left:0;top:0;opacity:0;pointer-events:none;z-index:-1',
  'below-fold': 'left:0;top:calc(100vh + 300px);opacity:0;pointer-events:none;z-index:-1',
};

interface Seen {
  state: string;
  at: number;
}

/** A mounted component whose `@defer` block is being watched. */
export interface Lab<T> {
  instance: T;
  host: HTMLElement;
  /** What the block shows now: placeholder, loading, content, error, or nothing. */
  state(): string;
  /** Every state the block showed, in order: "placeholder → loading → content". */
  states(): string;
  /** Milliseconds from the mount until `state` first showed, or -1. */
  shownAt(state: string): number;
  /** How long `state` stayed on screen, in milliseconds (until now if it still shows). */
  shownFor(state: string): number;
  /** How many JavaScript files the browser downloaded since the mount. */
  files(): number;
  /** The addresses of those files. */
  fileUrls(): string[];
  wait(ms: number): Promise<void>;
  /** Waits until the block shows `state`, or gives up after `timeout` ms. */
  until(state: string, timeout?: number): Promise<void>;
  /** Moves the component, for viewport triggers. */
  move(place: Place): void;
  /** Fires a DOM event on the first element that matches, like a user would. */
  fire(selector: string, event: string): void;
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Counts the JavaScript files the browser downloads from now on. Call `stop()` when done. */
export function countScripts(): { count: () => number; urls: () => string[]; stop: () => void } {
  const scripts: string[] = [];
  const add = (entries: PerformanceEntryList) => {
    scripts.push(...entries.map((entry) => entry.name).filter((url) => /\.m?js(\?|$)/.test(url)));
    return scripts;
  };
  const observer = new PerformanceObserver((list) => add(list.getEntries()));
  observer.observe({ type: 'resource' });
  return {
    count: () => add(observer.takeRecords()).length,
    urls: () => [...add(observer.takeRecords())],
    stop: () => observer.disconnect(),
  };
}

/**
 * Mounts a component in this app (so the real scheduler, timers and triggers run), records every
 * state its `@defer` block shows (elements with a `data-state` attribute), counts the JavaScript
 * files downloaded meanwhile, runs `run`, and always cleans up.
 */
export async function runLab<T, R>(
  type: Type<T>,
  env: EnvironmentInjector,
  run: (lab: Lab<T>) => R | Promise<R>,
  place: Place = 'off-screen',
): Promise<R> {
  const appRef = env.get(ApplicationRef);
  const box = document.createElement('div');
  const move = (to: Place) => (box.style.cssText = `position:fixed;width:300px;${PLACES[to]}`);
  move(place);
  document.body.append(box);

  // JS FILES: every script the browser downloads from now on
  const downloads = countScripts();

  // STATES: what the block shows, read again after every DOM change
  const start = performance.now();
  const seen: Seen[] = [];
  const read = () =>
    [...box.querySelectorAll('[data-state]')]
      .map((el) => el.getAttribute('data-state'))
      .join(' + ') || 'nothing';
  const record = () => {
    const state = read();
    if (seen.at(-1)?.state !== state) seen.push({ state, at: performance.now() - start });
  };
  const changes = new MutationObserver(record);
  changes.observe(box, { childList: true, subtree: true, attributes: true });

  const ref = createComponent(type, { environmentInjector: env, hostElement: box });
  appRef.attachView(ref.hostView);
  ref.changeDetectorRef.detectChanges();
  record();

  const index = (state: string) => seen.findIndex((step) => step.state === state);
  const lab: Lab<T> = {
    instance: ref.instance,
    host: box,
    state: read,
    states: () => seen.map((step) => step.state).join(' → '),
    shownAt: (state) => Math.round(seen[index(state)]?.at ?? -1),
    shownFor: (state) => {
      const i = index(state);
      if (i === -1) return 0;
      const end = seen[i + 1]?.at ?? performance.now() - start;
      return Math.round(end - seen[i].at);
    },
    files: downloads.count,
    fileUrls: downloads.urls,
    wait,
    async until(state, timeout = 4000) {
      const end = performance.now() + timeout;
      while (read() !== state && performance.now() < end) await wait(10);
    },
    move,
    fire(selector, event) {
      const target = box.querySelector(selector);
      if (!target) throw new Error(`no ${selector}`);
      target.dispatchEvent(new Event(event, { bubbles: event !== 'mouseenter' }));
    },
  };

  try {
    return await run(lab);
  } finally {
    downloads.stop();
    changes.disconnect();
    appRef.detachView(ref.hostView);
    ref.destroy();
    box.remove();
  }
}
