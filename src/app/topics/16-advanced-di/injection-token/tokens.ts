import { Component, inject, InjectionToken } from '@angular/core';

// A TOKEN WITH A DEFAULT: providedIn 'root' + a factory, nothing to register
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => 'https://api.ngmastery.dev',
});

// A TOKEN WITHOUT A DEFAULT: someone must provide it
export interface FeatureFlags {
  newCheckout: boolean;
}
export const FEATURE_FLAGS = new InjectionToken<FeatureFlags>('FEATURE_FLAGS');

// READERS
@Component({
  selector: 'app-api-badge',
  template: 'API_URL <strong class="mono">{{ url }}</strong>',
})
export class ApiBadge {
  protected readonly url = inject(API_URL);
}

@Component({
  selector: 'app-flags-badge',
  template: `FEATURE_FLAGS
    <strong class="mono">{{
      flags ? 'newCheckout: ' + flags.newCheckout : 'null (not provided)'
    }}</strong>`,
})
export class FlagsBadge {
  protected readonly flags = inject(FEATURE_FLAGS, { optional: true });
}

// A ZONE THAT OVERRIDES BOTH, like a mock setup or a feature area
@Component({
  selector: 'app-mock-zone',
  providers: [
    { provide: API_URL, useValue: 'http://localhost:3000' },
    { provide: FEATURE_FLAGS, useValue: { newCheckout: true } },
  ],
  template: '<ng-content />',
})
export class MockZone {}
