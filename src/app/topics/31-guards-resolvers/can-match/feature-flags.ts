import { Service, signal } from '@angular/core';

/** Feature flags, as they might come from a config service. */
@Service()
export class FeatureFlags {
  readonly newCheckout = signal(false);
}
