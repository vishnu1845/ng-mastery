import { ComponentRef, createComponent, EnvironmentInjector, Type } from '@angular/core';

/** Runs one scenario from an error page. It throws, logs, or quietly works. */
export type Repro = (env: EnvironmentInjector) => void | Promise<void>;

/** The broken and the fixed scenario of one error case. */
export interface ReproPair {
  broken: Repro;
  fixed: Repro;
}

/** What a scenario did: the error it threw, and what it printed to the console. */
export interface ReproResult {
  thrown?: string;
  logged: string[];
}

// RUN A SCENARIO: catch what it throws, collect what it logs
export async function runRepro(repro: Repro, env: EnvironmentInjector): Promise<ReproResult> {
  const logged: string[] = [];
  const { error, warn } = console;
  const collect =
    (print: typeof console.error) =>
    (...args: unknown[]): void => {
      logged.push(args.map((arg) => (arg instanceof Error ? arg.message : String(arg))).join(' '));
      print(...args); // still visible in the browser's devtools
    };
  console.error = collect(error);
  console.warn = collect(warn);

  try {
    await repro(env);
    return { logged };
  } catch (caught) {
    return { thrown: caught instanceof Error ? caught.message : String(caught), logged };
  } finally {
    console.error = error;
    console.warn = warn;
  }
}

// MOUNT A COMPONENT: detached from the page, destroyed by the caller
export function mount<T>(
  type: Type<T>,
  env: EnvironmentInjector,
  options: Pick<Parameters<typeof createComponent>[1], 'bindings'> = {},
): ComponentRef<T> {
  return createComponent(type, {
    environmentInjector: env,
    hostElement: document.createElement('div'),
    ...options,
  });
}

/** Mounts, runs change detection once, then destroys, even when something throws. */
export function render<T>(
  type: Type<T>,
  env: EnvironmentInjector,
  then?: (ref: ComponentRef<T>) => void,
): void {
  const ref = mount(type, env);
  try {
    ref.changeDetectorRef.detectChanges();
    then?.(ref);
  } finally {
    ref.destroy();
  }
}
