import { PlatformLocation } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { MOCK_PLATFORM_LOCATION_CONFIG, MockPlatformLocation } from '@angular/common/testing';
import { type ApplicationConfig, type ApplicationRef, type Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import type { FrameApi, FrameEvents } from './frame-api';

// Runs inside the preview frame: starts the reader's compiled app with its own copy of Angular
// (development mode, so errors read like they do in `ng serve`).

interface AppModule {
  App?: Type<unknown>;
  appConfig?: ApplicationConfig;
}

let app: ApplicationRef | undefined;
let code = '';
let module: AppModule | undefined;

const practice: FrameApi = {
  async load(js) {
    code = js;
    module = undefined;
    // A file without a component is a script: it runs from the top on every mount
    if (!js.includes('defineComponent')) return;
    module = await importCode(js);
    if (typeof module.App !== 'function') {
      throw new Error('Export the main component from the file: export class App { … }');
    }
  },

  async mount(startUrl = '/') {
    practice.unmount();
    document.body.replaceChildren();
    if (!module) {
      await importCode(code);
      return;
    }
    document.body.append(document.createElement(selectorOf(module.App!)));
    app = await bootstrapApplication(module.App!, {
      providers: [
        provideHttpClient(),
        // The frame has no real address, so routes live in memory
        { provide: PlatformLocation, useClass: MockPlatformLocation },
        {
          provide: MOCK_PLATFORM_LOCATION_CONFIG,
          useValue: { startUrl: `http://localhost${startUrl}` },
        },
        ...(module.appConfig?.providers ?? []),
      ],
    });
  },

  unmount() {
    app?.destroy();
    app = undefined;
  },

  async stable() {
    await app?.whenStable();
  },

  url() {
    const location = app?.injector.get(PlatformLocation);
    return location ? location.pathname + location.search : '';
  },
};

/** A new URL each time, so the file's top-level code runs again. */
async function importCode(js: string): Promise<AppModule> {
  const url = URL.createObjectURL(new Blob([js], { type: 'text/javascript' }));
  try {
    return (await import(url)) as AppModule;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** 'app-root' from the component's metadata; Angular needs that element on the page. */
function selectorOf(component: Type<unknown>): string {
  const { ɵcmp } = component as unknown as { ɵcmp?: { selectors: string[][] } };
  if (!ɵcmp) throw new Error('App has no @Component() decorator.');
  return ɵcmp.selectors[0]?.[0] || 'ng-component';
}

// CONSOLE: what the reader logs (and what Angular reports) goes to the Console tab
const events = window as unknown as FrameEvents;
for (const level of ['log', 'info', 'warn', 'error'] as const) {
  const original = console[level].bind(console);
  console[level] = (...values: unknown[]) => {
    const text = values.map(show).join(' ');
    if (text.startsWith('Angular is running in development mode')) return;
    if (events.onPracticeLog) events.onPracticeLog(level, text);
    else original(...values);
  };
}
window.addEventListener('error', (event) => {
  console.error(event.error ?? event.message);
  event.preventDefault();
});
window.addEventListener('unhandledrejection', (event) => {
  console.error(event.reason);
  event.preventDefault();
});

/** A short, readable version of any logged value. */
function show(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`;
  if (typeof value === 'object' && value !== null) {
    try {
      return JSON.stringify(value) ?? String(value);
    } catch {
      return Object.prototype.toString.call(value);
    }
  }
  return String(value);
}

(window as unknown as { practice: FrameApi }).practice = practice;
events.onPracticeReady?.();
