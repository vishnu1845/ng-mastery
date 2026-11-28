import { AsyncSubject, Observable } from 'rxjs';

export interface AppConfig {
  theme: string;
  apiUrl: string;
}

/**
 * Loads the config once. Every caller, early or late, gets the same final result.
 * (Today `shareReplay(1)` is the usual way to do this, topic 22.)
 */
export class ConfigLoader {
  requests = 0;
  private result?: AsyncSubject<AppConfig>;

  constructor(private readonly delayMs = 400) {}

  load(): Observable<AppConfig> {
    if (!this.result) {
      this.result = new AsyncSubject<AppConfig>();
      this.fakeRequest().subscribe(this.result); // the AsyncSubject is the observer
    }
    return this.result.asObservable();
  }

  // A pretend HTTP call: one value, then complete
  private fakeRequest(): Observable<AppConfig> {
    return new Observable<AppConfig>((subscriber) => {
      this.requests++;
      const id = setTimeout(() => {
        subscriber.next({ theme: 'dark', apiUrl: '/api/v2' });
        subscriber.complete();
      }, this.delayMs);
      return () => clearTimeout(id);
    });
  }
}
