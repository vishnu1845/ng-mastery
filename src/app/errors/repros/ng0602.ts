import { computed, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { ReproPair } from './repro';

// BROKEN: toSignal() inside a computed: it would subscribe on every run
function insideComputed(env: EnvironmentInjector): void {
  const seconds = computed(() =>
    runInInjectionContext(env, () => toSignal(of(1), { manualCleanup: true }))(),
  );
  seconds();
}

// FIXED: toSignal() once, outside; the computed only reads it
function outsideComputed(env: EnvironmentInjector): void {
  const tick = runInInjectionContext(env, () => toSignal(of(1), { manualCleanup: true }));
  const seconds = computed(() => tick());
  seconds();
}

export default [{ broken: insideComputed, fixed: outsideComputed }] satisfies ReproPair[];
