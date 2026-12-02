import { effect, Signal, signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/**
 * A counter that goes up on every event of a control (value, status, touched, pristine,
 * submit, reset). Read it in a template or computed to re-read the control's getters,
 * which are plain properties, not signals. Call it in an injection context.
 */
export function watchControl(control: () => AbstractControl | null | undefined): Signal<number> {
  const version = signal(0);
  effect((onCleanup) => {
    const subscription = control()?.events.subscribe(() => version.update((v) => v + 1));
    version.update((v) => v + 1);
    onCleanup(() => subscription?.unsubscribe());
  });
  return version;
}
