import { afterNextRender, Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { buildName, downloadedFiles, formatSize, SiteFile } from '../_shared/build-files';
import { workspace } from '../_shared/workspace';

/** Where a downloaded file came from. */
type Source = 'build output' | 'Vite: pre-bundled package' | 'Vite: dev server';

/** Sorts a file of this page by who made it. */
function sourceOf(file: SiteFile): Source {
  if (file.name.includes('/vite/deps/')) return 'Vite: pre-bundled package';
  if (file.name.startsWith('@')) return 'Vite: dev server';
  return 'build output';
}

/** A dev server path without this computer's folders: `.angular/cache/…/@angular_core.js`. */
function shortPath(name: string): string {
  const cache = name.indexOf('.angular/cache/');
  return cache >= 0 ? name.slice(cache).replace(/\?.*$/, '') : name.replace(/\?.*$/, '');
}

const hashOf = (name: string) => /-([A-Za-z0-9_-]{8})\.js$/.exec(name)?.[1] ?? null;

/** The application builder: esbuild bundles the code, Vite serves it during ng serve. */
@Component({
  imports: [CaseList],
  selector: 'app-esbuild-vite-demo',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss', '../_shared/build-lesson.scss'],
  templateUrl: './esbuild-vite-demo.html',
})
export default class EsbuildViteDemo {
  protected readonly build = buildName();
  protected readonly rows = signal<{ source: Source; files: number; size: string }[]>([]);

  constructor() {
    afterNextRender(() => this.refresh());
  }

  protected refresh(): void {
    const files = downloadedFiles();
    const sources: Source[] = ['build output', 'Vite: pre-bundled package', 'Vite: dev server'];
    this.rows.set(
      sources.map((source) => {
        const group = files.filter((file) => sourceOf(file) === source);
        const bytes = group.reduce((sum, file) => sum + file.bytes, 0);
        return { source, files: group.length, size: formatSize(bytes) };
      }),
    );
  }

  protected readonly cases: Case[] = [
    {
      code: "fetch('/code/angular.json'): the builders of this site",
      run: async () => {
        const { build, serve } = await workspace();
        return `ng build: ${build.builder} · ng serve: ${serve.builder} · outputMode: ${build.options['outputMode']}`;
      },
    },
    {
      code: 'Is the Vite client script on this page?',
      run: () => {
        const client = document.querySelector('script[src="/@vite/client"]') !== null;
        return `${this.build} build: <script src="/@vite/client">: ${client}`;
      },
    },
    {
      code: 'Where did @angular/core come from?',
      run: () => {
        const core = downloadedFiles().find((file) =>
          file.name.includes('vite/deps/@angular_core'),
        );
        return core
          ? `${this.build} build: ${shortPath(core.name)}, pre-bundled by Vite`
          : `${this.build} build: no vite/deps file · Angular is inside the build's own chunks`;
      },
    },
    {
      code: 'The file names: who wrote the hashes?',
      run: () => {
        const scripts = downloadedFiles().filter((file) => sourceOf(file) === 'build output');
        const main = scripts.find((file) => /^main/.test(file.name));
        const chunkHashes = scripts
          .filter((file) => file.name.startsWith('chunk-'))
          .map((file) => hashOf(file.name))
          .filter((hash): hash is string => hash !== null);
        const mainHash = main ? hashOf(main.name) : null;
        const lowercase = chunkHashes.some((hash) => /[a-z]/.test(hash));
        return `${this.build} build: main: ${mainHash ? `hash ${/^[A-Z0-9]+$/.test(mainHash) ? 'A–Z and 0–9 only (esbuild)' : 'mixed case'}` : 'no hash'} · some chunk hashes have lowercase letters (Rolldown): ${lowercase}`;
      },
    },
    {
      code: 'How many JavaScript files did this page load?',
      run: () => {
        const files = downloadedFiles().filter((file) => /\.m?js$/.test(file.name));
        const vite = files.filter((file) => sourceOf(file) !== 'build output').length;
        return `${this.build} build: ${files.length} files · from Vite: ${vite}`;
      },
    },
  ];
}
