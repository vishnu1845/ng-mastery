import { afterNextRender, Component, computed, isDevMode, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { buildName, findInScripts } from '../../41-build-compilation/_shared/build-files';
import { Workspace, workspace } from '../../41-build-compilation/_shared/workspace';
import { environment } from './environment';

// The two markers, glued at runtime so this file never contains them
const PRODUCTION_TAG = ['ENV', 'PRODUCTION', '4201'].join('-');
const DEVELOPMENT_TAG = ['ENV', 'DEVELOPMENT', '4201'].join('-');

/** What the application builder uses when an option is set nowhere (its schema defaults). */
const DEFAULTS: Record<string, unknown> = {
  optimization: true,
  sourceMap: false,
  outputHashing: 'none',
  extractLicenses: true,
  namedChunks: false,
  aot: true,
};

/** One option of a configuration, and where its value came from. */
interface OptionRow {
  name: string;
  value: string;
  from: 'configuration' | 'options' | 'default';
}

/** The options one configuration builds with: its overrides, then `options`, then defaults. */
function effectiveOptions(ws: Workspace, configuration: string): OptionRow[] {
  const overrides = ws.build.configurations[configuration] ?? {};
  const names = [...new Set([...Object.keys(DEFAULTS), ...Object.keys(overrides)])];
  return names.map((name) => {
    const [value, from]: [unknown, OptionRow['from']] =
      name in overrides
        ? [overrides[name], 'configuration']
        : name in ws.build.options
          ? [ws.build.options[name], 'options']
          : [DEFAULTS[name], 'default'];
    const text =
      name === 'fileReplacements'
        ? `${(value as unknown[]).length} file swapped`
        : name === 'budgets'
          ? `${(value as unknown[]).length} budgets`
          : JSON.stringify(value);
    return { name, value: text, from };
  });
}

/** Build configurations: one angular.json, different builds for development and production. */
@Component({
  imports: [CaseList],
  selector: 'app-build-configs-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './build-configs-demo.html',
})
export default class BuildConfigsDemo {
  protected readonly build = buildName();
  protected readonly environment = environment;
  protected readonly configuration = signal<'production' | 'development'>('production');
  private readonly ws = signal<Workspace | null>(null);
  protected readonly rows = computed(() => {
    const ws = this.ws();
    return ws ? effectiveOptions(ws, this.configuration()) : [];
  });

  constructor() {
    afterNextRender(async () => this.ws.set(await workspace()));
  }

  protected readonly cases: Case[] = [
    {
      code: "fetch('/code/angular.json'): which configuration does each command use?",
      run: async () => {
        const { build, serve } = await workspace();
        return `ng build: ${build.defaultConfiguration} · ng serve: ${serve.defaultConfiguration}`;
      },
    },
    {
      code: "import { environment } from './environment': what this build got",
      run: () =>
        `${this.build} build: name "${environment.name}" · apiUrl ${environment.apiUrl} · showDebugPanel ${environment.showDebugPanel}`,
    },
    {
      code: "Each file's marker in the JavaScript this page downloaded",
      run: async () => {
        const production = (await findInScripts(PRODUCTION_TAG)) !== null;
        const development = (await findInScripts(DEVELOPMENT_TAG)) !== null;
        return `${this.build} build: environment.ts: ${production} · environment.development.ts: ${development}`;
      },
    },
    {
      code: 'What the development configuration changes',
      run: async () => {
        const ws = await workspace();
        return effectiveOptions(ws, 'development')
          .filter((row) => row.from === 'configuration')
          .map((row) => `${row.name}: ${row.value}`)
          .join(' · ');
      },
    },
    {
      code: 'What the production configuration changes',
      run: async () => {
        const ws = await workspace();
        return effectiveOptions(ws, 'production')
          .filter((row) => row.from === 'configuration')
          .map((row) => `${row.name}: ${row.value}`)
          .join(' · ');
      },
    },
    {
      code: 'isDevMode() in this build',
      run: () => `${this.build} build: ${isDevMode()}`,
    },
  ];
}
