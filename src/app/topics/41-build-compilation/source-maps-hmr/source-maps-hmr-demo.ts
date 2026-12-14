import { Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { buildName, fileText, findInScripts, FoundCode, mainScript } from '../_shared/build-files';
import { workspace } from '../_shared/workspace';
import { HmrCounter } from './hmr-counter';

const SOURCE_FILE = 'src/app/topics/41-build-compilation/source-maps-hmr/hmr-counter.ts';
// glued at runtime, so this file never contains the texts it looks for
const COUNTER = new RegExp(`selectors:\\s*\\[\\[["'\`]${['app', 'hmr', 'counter'].join('-')}`);
const HMR_EVENT = ['angular', 'component-update'].join(':');

/** A source map: which original files a bundle came from, with their text. */
interface SourceMap {
  sources: string[];
  sourcesContent?: (string | null)[];
}

/** The `//# sourceMappingURL=` at the end of a file: "inline", a file name, or null. */
function mapReference(code: string): string | null {
  const match = /\/\/# sourceMappingURL=(\S+)\s*$/.exec(code);
  if (!match) return null;
  return match[1].startsWith('data:') ? 'inline' : match[1];
}

/** Reads the source map of a downloaded file, inline or from its .map file. */
async function readMap(found: FoundCode): Promise<SourceMap | null> {
  const match = /\/\/# sourceMappingURL=(\S+)\s*$/.exec(found.code);
  if (!match) return null;
  const reference = match[1];
  if (reference.startsWith('data:')) {
    const base64 = reference.slice(reference.indexOf(',') + 1);
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  const response = await fetch(new URL(reference, found.file.url));
  return response.ok ? response.json() : null;
}

/** The chunk that holds HmrCounter's compiled code. */
const counterChunk = () => findInScripts(COUNTER);

/** Source maps lead from the bundle back to your files; HMR swaps code while the app runs. */
@Component({
  imports: [CaseList, HmrCounter],
  selector: 'app-source-maps-hmr-demo',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss', '../_shared/build-lesson.scss'],
  templateUrl: './source-maps-hmr-demo.html',
})
export default class SourceMapsHmrDemo {
  protected readonly build = buildName();
  protected readonly original = signal<string | null>(null);

  protected async showOriginal(): Promise<void> {
    const found = await counterChunk();
    const map = found ? await readMap(found) : null;
    const index = map?.sources.findIndex((source) => source.endsWith(SOURCE_FILE)) ?? -1;
    this.original.set(
      map && index >= 0
        ? (map.sourcesContent?.[index] ?? '(the map lists the file but has no content)')
        : `No source map in the ${this.build} build: the browser only has the bundled code.`,
    );
  }

  protected readonly cases: Case[] = [
    {
      code: "fetch('/code/angular.json'): sourceMap in each configuration",
      run: async () => {
        const { build } = await workspace();
        const value = (name: string) =>
          JSON.stringify(build.configurations[name]?.['sourceMap'] ?? '(not set: false)');
        return `production: ${value('production')} · development: ${value('development')}`;
      },
    },
    {
      code: 'The end of the main script: is there a //# sourceMappingURL?',
      run: async () => {
        const main = mainScript();
        if (!main) return '(no main script)';
        const reference = mapReference(await fileText(main.src));
        const mapFile = await fetch(main.src + '.map', { method: 'HEAD' });
        return `${this.build} build: ${reference ?? 'none'} · ${new URL(main.src).pathname}.map: ${mapFile.status}`;
      },
    },
    {
      code: "HmrCounter's chunk: does its source map lead back to hmr-counter.ts?",
      run: async () => {
        const found = await counterChunk();
        if (!found) return 'chunk not found';
        const map = await readMap(found);
        if (!map) return `${this.build} build: no source map`;
        const index = map.sources.findIndex((source) => source.endsWith(SOURCE_FILE));
        return `${this.build} build: ${map.sources.length} original files · hmr-counter.ts listed: ${index >= 0} · its text included: ${index >= 0 && !!map.sourcesContent?.[index]}`;
      },
    },
    {
      code: 'Is HMR wired into the compiled HmrCounter?',
      run: async () => {
        const found = await counterChunk();
        if (!found) return 'chunk not found';
        const hmr = found.code.includes(HMR_EVENT);
        const client = document.querySelector('script[src="/@vite/client"]') !== null;
        return `${this.build} build: listens for "${HMR_EVENT}": ${hmr} · Vite client on the page: ${client}`;
      },
    },
    {
      code: 'The ng debugging global (ng.getComponent in the console)',
      run: () => {
        const ng = (globalThis as { ng?: { getComponent?: unknown } }).ng;
        return `${this.build} build: typeof ng.getComponent: ${typeof ng?.getComponent}`;
      },
    },
  ];
}
