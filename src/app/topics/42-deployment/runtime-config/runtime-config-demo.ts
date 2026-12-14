import { Component, inject, provideAppInitializer, Service, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { sandbox } from '../../28-routing-basics/_shared/sandbox';
import { buildName, findInScripts } from '../../41-build-compilation/_shared/build-files';
import { AppConfigStore, CONFIG_URL } from './app-config';

// The config file's marker, glued at runtime so this file never contains it
const RELEASE = ['CFG', 'RUNTIME', '4202'].join('-');

/** A store just for one sandbox app, so its config never touches this page's root store. */
@Service({ autoProvided: false })
class SandboxConfig extends AppConfigStore {}

/** The first screen of the sandbox app: it reads the config straight away. */
@Component({
  selector: 'app-config-home',
  template: `<p>API: {{ store.config()?.apiUrl ?? 'no config yet' }}</p>`,
})
class ConfigHome {
  protected readonly store = inject(SandboxConfig);
}

/** Starts a tiny app whose initializer waits `delay` ms, then loads `url`. */
async function startWithInitializer(url: string, delay: number) {
  const start = performance.now();
  const app = await sandbox([{ path: '', component: ConfigHome }], {
    providers: [
      SandboxConfig,
      provideAppInitializer(async () => {
        const store = inject(SandboxConfig);
        await new Promise((resolve) => setTimeout(resolve, delay));
        await store.load(url);
      }),
    ],
  });
  const startedMs = performance.now() - start;
  try {
    await app.go('/');
    return { startedMs, text: app.host.textContent?.trim() ?? '' };
  } finally {
    app.destroy();
  }
}

/** Runtime config: values read from the server when the app starts, not baked into the build. */
@Component({
  imports: [CaseList],
  selector: 'app-runtime-config-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './runtime-config-demo.html',
})
export default class RuntimeConfigDemo {
  protected readonly build = buildName();
  protected readonly store = inject(AppConfigStore);
  protected readonly status = signal('Not loaded yet.');

  protected async load(): Promise<void> {
    const start = performance.now();
    await this.store.load();
    this.status.set(`Loaded from ${CONFIG_URL} in ${(performance.now() - start).toFixed(0)} ms`);
  }

  protected readonly cases: Case[] = [
    {
      code: `fetch('${CONFIG_URL}'): the file and its Cache-Control header`,
      run: async () => {
        const response = await fetch(CONFIG_URL, { cache: 'no-store' });
        const config = await response.json();
        return `${this.build} build: ${response.status} · apiUrl ${config.apiUrl} · Cache-Control: ${response.headers.get('cache-control') ?? '(none)'}`;
      },
    },
    {
      code: "Is the config's release marker in the JavaScript this page downloaded?",
      run: async () =>
        `${(await findInScripts(RELEASE)) !== null}: the build does not know these values`,
    },
    {
      code: 'provideAppInitializer(() => wait 300 ms, then load the config): start the app',
      run: async () => {
        const { startedMs, text } = await startWithInitializer(CONFIG_URL, 300);
        return `the app started after ${startedMs >= 300 ? 'at least 300 ms' : `${startedMs.toFixed(0)} ms`} · first screen: "${text}"`;
      },
    },
    {
      code: 'The same, with a config URL that does not exist',
      run: async () => {
        try {
          await startWithInitializer('/deployment/no-such-config.json', 0);
          return 'the app started';
        } catch (error) {
          return `${this.build} build: the app never started: ${(error as Error).message}`;
        }
      },
    },
  ];
}
