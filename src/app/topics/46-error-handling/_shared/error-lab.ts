import {
  ApplicationRef,
  ComponentRef,
  DOCUMENT,
  EnvironmentProviders,
  ErrorDetails,
  ErrorHandler,
  Provider,
  Type,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';

/** "Error: Ramen is cold": the class name and the first line of the message. */
export function describeError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const name = (error as { name?: unknown }).name ?? error.constructor?.name ?? 'Error';
    return `${String(name)}: ${String((error as { message: unknown }).message).split('\n')[0]}`;
  }
  return `${typeof error}: ${String(error)}`;
}

/** An ErrorHandler that only remembers what it got, so nothing reaches the console. */
export class RecordingHandler extends ErrorHandler {
  readonly errors: string[] = [];
  readonly raw: unknown[] = [];
  readonly viewErrors: { error: string; details: ErrorDetails }[] = [];
  /** Called after each error, for a live log. */
  listener?: (text: string) => void;

  override handleError(error: unknown): void {
    const text = describeError(error);
    this.errors.push(text);
    this.raw.push(error);
    this.listener?.(text);
  }
}

/** A recording handler that also implements the optional onViewError hook (Angular 22.2). */
export class ViewRecordingHandler extends RecordingHandler {
  override onViewError(error: Error, details: ErrorDetails): void {
    this.viewErrors.push({ error: describeError(error), details });
    this.handleError(error);
  }
}

/** A tiny second app, with its own ErrorHandler and its own window. */
export interface Lab<T> {
  appRef: ApplicationRef;
  handler: RecordingHandler;
  /** The lab's own window: errors thrown here never reach the site's window. */
  win: Window & typeof globalThis;
  ref: ComponentRef<T> | null;
  host: HTMLElement;
  /** Waits for timers and change detection to finish. */
  settle(ms?: number): Promise<void>;
  /** Runs code in the lab's window (its timers and promises belong to it). */
  inWindow(code: string): void;
  destroy(): void;
}

export interface LabOptions {
  providers?: (Provider | EnvironmentProviders)[];
  handler?: RecordingHandler;
  /** Where to render the component. Default: a box inside the hidden frame. */
  host?: HTMLElement;
}

/**
 * Starts a second app with `createApplication()`. Its DOCUMENT is an empty hidden iframe, so
 * provideBrowserGlobalErrorListeners() listens to that frame's window, not to this page's.
 */
export async function startLab<T>(component?: Type<T>, options: LabOptions = {}): Promise<Lab<T>> {
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = 'error lab';
  document.body.append(frame);
  const win = frame.contentWindow as Window & typeof globalThis;
  const doc = win.document;
  const handler = options.handler ?? new RecordingHandler();
  const appRef = await createApplication({
    providers: [
      { provide: DOCUMENT, useValue: doc },
      { provide: ErrorHandler, useValue: handler },
      ...(options.providers ?? []),
    ],
  });
  const host = options.host ?? doc.body.appendChild(doc.createElement('div'));
  let ref: ComponentRef<T> | null = null;
  if (component) {
    const target = host.appendChild(host.ownerDocument.createElement('div'));
    // the options form: `target` belongs to the frame, so `instanceof Element` would be false here
    ref = appRef.bootstrap(component, { hostElement: target });
  }
  return {
    appRef,
    handler,
    win,
    ref,
    host,
    async settle(ms = 30) {
      await new Promise((resolve) => setTimeout(resolve, ms));
      await appRef.whenStable();
    },
    inWindow(code: string) {
      // a function made by the frame's own Function, so its errors are reported to the frame
      new win.Function(code)();
    },
    destroy() {
      appRef.destroy();
      frame.remove();
    },
  };
}

/** The text of an element of the lab, spaces squeezed. */
export function textOf(host: HTMLElement, selector = ':scope > *'): string {
  return (host.querySelector(selector)?.textContent ?? '').replace(/\s+/g, ' ').trim();
}
