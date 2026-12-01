import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, timer } from 'rxjs';
import { ReproPair } from './repro';

// BROKEN: an Observable that emits later (like HTTP), with requireSync
function asyncWithRequireSync(env: EnvironmentInjector): void {
  runInInjectionContext(env, () => toSignal(timer(10), { requireSync: true, manualCleanup: true }));
}

// FIXED: the same Observable with an initialValue (and requireSync only for a BehaviorSubject)
function withInitialValue(env: EnvironmentInjector): void {
  runInInjectionContext(env, () => {
    toSignal(timer(10), { initialValue: 0, manualCleanup: true });
    toSignal(new BehaviorSubject(1), { requireSync: true, manualCleanup: true });
  });
}

export default [{ broken: asyncWithRequireSync, fixed: withInitialValue }] satisfies ReproPair[];
