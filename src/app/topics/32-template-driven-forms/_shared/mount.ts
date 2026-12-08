import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  EnvironmentInjector,
  Type,
} from '@angular/core';

/** A component mounted off-screen for a measurement. */
export interface Mounted<T> {
  ref: ComponentRef<T>;
  instance: T;
  host: HTMLElement;
  /** Waits for the microtasks forms use, then runs change detection. */
  settle(): Promise<void>;
  /** Types into an input, like a user: sets the value and fires `input`. */
  type(selector: string, value: string): Promise<void>;
  /** Focus leaves the input: fires `blur`. */
  blur(selector: string): Promise<void>;
  /** The ng-* classes on an element. */
  classes(selector: string): string;
}

/**
 * Mounts a component in a hidden box, runs `measure`, and always cleans up.
 * `attach` joins the app's change detection, so effects and resources inside run on their own.
 */
export async function measure<T, R>(
  type: Type<T>,
  env: EnvironmentInjector,
  run: (mounted: Mounted<T>) => R | Promise<R>,
  options: { attach?: boolean } = {},
): Promise<R> {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:-9999px;top:0;width:300px';
  document.body.append(box);
  const ref = createComponent(type, { environmentInjector: env, hostElement: box });
  const appRef = options.attach ? env.get(ApplicationRef) : null;
  appRef?.attachView(ref.hostView);
  const find = (selector: string) => {
    const found = box.querySelector<HTMLInputElement>(selector);
    if (!found) throw new Error(`no ${selector}`);
    return found;
  };
  const settle = async () => {
    await Promise.resolve();
    await Promise.resolve();
    ref.changeDetectorRef.detectChanges();
  };
  const mounted: Mounted<T> = {
    ref,
    instance: ref.instance,
    host: box,
    settle,
    async type(selector, value) {
      const input = find(selector);
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await settle();
    },
    async blur(selector) {
      find(selector).dispatchEvent(new Event('blur'));
      await settle();
    },
    classes: (selector) =>
      [...find(selector).classList].filter((name) => name.startsWith('ng-')).join(' ') || '(none)',
  };
  try {
    ref.changeDetectorRef.detectChanges();
    return await run(mounted);
  } finally {
    appRef?.detachView(ref.hostView);
    ref.destroy();
    box.remove();
  }
}
