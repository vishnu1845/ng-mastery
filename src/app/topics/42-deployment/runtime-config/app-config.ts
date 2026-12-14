import { Injectable, signal } from '@angular/core';

// SECTION RUNTIME CONFIG
// Read when the app starts, from a file the server hosts: the same build can run against any
// backend. Change the file on the server and the next visit gets the new values, no rebuild.

export interface AppConfig {
  apiUrl: string;
  supportEmail: string;
  features: { newCheckout: boolean };
  release: string;
}

export const CONFIG_URL = '/deployment/app-config.json';

@Injectable({ providedIn: 'root' })
export class AppConfigStore {
  private readonly value = signal<AppConfig | null>(null);
  readonly config = this.value.asReadonly();

  /** Downloads the config. `no-store`: always ask the server, never an old cached copy. */
  async load(url = CONFIG_URL): Promise<void> {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Config ${url} failed: ${response.status} ${response.statusText}`);
    }
    this.value.set((await response.json()) as AppConfig);
  }
}

/*
// app.config.ts: the app waits for this before it renders anything
export const appConfig: ApplicationConfig = {
  providers: [
    provideAppInitializer(() => inject(AppConfigStore).load()),
  ],
};
*/
