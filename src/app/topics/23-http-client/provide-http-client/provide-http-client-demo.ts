import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { absolute, localHttpClient } from '../_shared/http-tools';

interface User {
  id: number;
  name: string;
}

let call = 0;

/** The same GET through three HttpClient setups: which browser API really sent it? */
@Component({
  imports: [CaseList],
  selector: 'app-provide-http-client-demo',
  styleUrl: './provide-http-client-demo.scss',
  templateUrl: './provide-http-client-demo.html',
})
export default class ProvideHttpClientDemo {
  // THE APP'S CLIENT: provideHttpClient() in app.config.ts (fetch, the default)
  private readonly http = inject(HttpClient);
  // A SECOND CLIENT: provideHttpClient(withXhr())
  private readonly xhrHttp = localHttpClient({ xhr: true });

  protected readonly backends: Case[] = [
    {
      code: "provideHttpClient()\n→ http.get<User[]>('demo-data/users.json')",
      run: () => this.sentBy(this.http),
    },
    {
      code: "provideHttpClient(withXhr())\n→ http.get<User[]>('demo-data/users.json')",
      run: () => this.sentBy(this.xhrHttp),
    },
  ];

  protected readonly missing: Case[] = [
    {
      code: "// an app with no provideHttpClient()\ncreateApplication({ providers: [] })\n→ http.get<User[]>('demo-data/users.json')",
      run: async () => {
        // A SECOND, EMPTY APP, so nothing from this site's app.config.ts is in it
        const app = await createApplication({ providers: [] });
        try {
          return await this.sentBy(app.injector.get(HttpClient));
        } finally {
          app.destroy();
        }
      },
    },
  ];

  /** Sends a real GET, then asks the browser's Resource Timing API how it went out. */
  private async sentBy(http: HttpClient): Promise<string> {
    const url = `demo-data/users.json?call=${++call}`;
    const users = await firstValueFrom(http.get<User[]>(url));
    const entry = await timingEntry(absolute(url));
    return `${users.length} users, sent by the browser's ${entry?.initiatorType ?? 'unknown'} API`;
  }
}

/** Resource timing entries can land a moment after the response, so wait for it briefly. */
async function timingEntry(url: string): Promise<PerformanceResourceTiming | undefined> {
  for (let i = 0; i < 20; i++) {
    const [entry] = performance.getEntriesByName(url) as PerformanceResourceTiming[];
    if (entry) return entry;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  return undefined;
}
