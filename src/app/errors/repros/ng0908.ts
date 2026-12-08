import { provideZoneChangeDetection } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { ReproPair } from './repro';

// Starts a second, empty app with these providers, then shuts it down
async function startApp(withZone: boolean): Promise<void> {
  const appRef = await createApplication({
    providers: withZone ? [provideZoneChangeDetection()] : [],
  });
  appRef.destroy();
}

export default [
  {
    // BROKEN: asks for Zone.js change detection on a page without Zone.js
    broken: () => startApp(true),
    // FIXED: zoneless, the default
    fixed: () => startApp(false),
  },
] satisfies ReproPair[];
