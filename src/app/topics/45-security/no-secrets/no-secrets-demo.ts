import { Component, inject, isDevMode, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { ForecastApi } from './forecast-api';
import { MAPS_CONFIG } from './maps-config';
import { filesContaining, loadedScripts } from './search-js';

/** Anything the frontend code holds, every visitor can read. Keys stay on the server. */
@Component({
  imports: [CaseList],
  selector: 'app-no-secrets-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/security-lesson.scss',
  ],
  templateUrl: './no-secrets-demo.html',
})
export default class NoSecretsDemo {
  private readonly forecastApi = inject(ForecastApi);
  private readonly build = isDevMode() ? 'development' : 'production';
  protected readonly region = MAPS_CONFIG.region;
  protected readonly needle = signal(MAPS_CONFIG.apiKey);
  protected readonly found = signal('');
  protected readonly forecast = signal('');

  protected async search(): Promise<void> {
    const { searched, found } = await filesContaining(this.needle());
    this.found.set(
      `searched ${searched} files · found in ${found.length}${found.length ? `: ${found.join(', ')}` : ''}`,
    );
  }

  protected async askServer(): Promise<void> {
    const answer = await firstValueFrom(this.forecastApi.today());
    this.forecast.set(`${answer.city}: ${answer.forecast}`);
  }

  protected readonly cases: Case[] = [
    {
      code: 'Search every JavaScript file this page loaded for MAPS_CONFIG.apiKey',
      run: async () => {
        const { searched, found } = await filesContaining(MAPS_CONFIG.apiKey);
        return `searched ${searched} files · the key is in ${found.length}`;
      },
    },
    {
      code: 'The text around it in that file: minified, still readable',
      run: async () => {
        for (const url of loadedScripts()) {
          const text = await (await fetch(url, { cache: 'force-cache' })).text();
          const at = text.indexOf(MAPS_CONFIG.apiKey);
          if (at < 0) continue;
          // the minifier may pick any quote character: show them all as "
          const around = text.slice(
            text.lastIndexOf('apiKey', at),
            at + MAPS_CONFIG.apiKey.length + 1,
          );
          return around.replace(/[`']/g, '"');
        }
        return 'not found';
      },
    },
    {
      code: 'The source map of that file: <file>.js.map',
      run: async () => {
        for (const url of loadedScripts()) {
          const text = await (await fetch(url, { cache: 'force-cache' })).text();
          if (!text.includes(MAPS_CONFIG.apiKey)) continue;
          const map = await fetch(`${url.split('?')[0]}.map`, { cache: 'no-store' });
          return `${this.build} build: ${map.status} ${map.ok ? '(the original TypeScript, comments included)' : '(not served)'}`;
        }
        return 'not found';
      },
    },
    {
      code: 'Ask the server: GET /demo-session/forecast (it holds the key)',
      run: async () => {
        const answer = await firstValueFrom(this.forecastApi.today());
        return `${answer.city}: ${answer.forecast} · the server used a ${answer.keyLength}-character key`;
      },
    },
    {
      code: "Search every JavaScript file for the server's key",
      run: async () => {
        // built from parts, so this demo's own file does not contain the key it looks for
        const serverKey = ['server', 'only', 'forecast', 'key'].join('-');
        const { found } = await filesContaining(serverKey);
        return `the key is in ${found.length} files`;
      },
    },
  ];
}
