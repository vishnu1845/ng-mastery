import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

export interface Forecast {
  city: string;
  forecast: string;
  keyLength: number;
}

/**
 * DO THIS: the browser calls this site's own server, and the server calls the paid API with the
 * key it keeps (an environment variable, used in src/demo-session.ts). The key never reaches the browser.
 */
@Injectable({ providedIn: 'root' })
export class ForecastApi {
  private readonly http = inject(HttpClient);

  today() {
    return this.http.get<Forecast>('/demo-session/forecast');
  }
}
