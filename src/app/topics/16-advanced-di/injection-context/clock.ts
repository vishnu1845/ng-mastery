import { assertInInjectionContext, inject, Service } from '@angular/core';

@Service()
export class Clock {
  readonly startedAt = '09:41';
}

// A REUSABLE INJECT HELPER: fails early, with its own name in the message
export function injectStartTime(): string {
  assertInInjectionContext(injectStartTime);
  return inject(Clock).startedAt;
}
