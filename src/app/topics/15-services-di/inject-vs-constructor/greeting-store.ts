import { computed, inject, Service, signal, Signal } from '@angular/core';
import { InstanceIds } from '../_shared/instance-ids';

@Service()
export class GreetingStore {
  readonly id = inject(InstanceIds).next('GreetingStore');
  readonly greeting = signal('Welcome to the Survey Corps');
}

/**
 * A reusable injection function: it calls inject() itself, so any component can use it
 * in a field. Constructor injection has no way to do this.
 */
export function injectLoudGreeting(): Signal<string> {
  const store = inject(GreetingStore);
  return computed(() => store.greeting().toUpperCase());
}
