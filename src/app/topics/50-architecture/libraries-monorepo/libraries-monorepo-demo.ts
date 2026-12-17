import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { GenerateViewer } from '../_shared/generate-viewer';
import { exported, fileEnding, loadSchematics } from '../_shared/schematics';

// MEASURING

/** A generated JSON file of `ng g library ninja-ui`, parsed (tsconfig files have comments). */
async function json<T>(suffix: string): Promise<T> {
  const text = fileEnding((await loadSchematics()).commands['library'], suffix);
  return JSON.parse(text.replace(/^\s*\/\*[\s\S]*?\*\/\s*$/gm, '')) as T;
}

@Component({
  selector: 'app-libraries-monorepo-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, GenerateViewer],
  templateUrl: './libraries-monorepo-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class LibrariesMonorepoDemo {
  protected readonly cases: Case[] = [
    {
      code: 'ng g library ninja-ui: the files it writes',
      run: async () => {
        const library = (await loadSchematics()).commands['library'];
        const inProject = Object.keys(library.files)
          .filter((path) => path.startsWith('/projects/ninja-ui/'))
          .map((path) => path.replace('/projects/ninja-ui/', ''));
        const outside = Object.keys(library.files)
          .filter((path) => !path.startsWith('/projects/'))
          .map((path) => path.slice(1));
        return `projects/ninja-ui/: ${inProject.join(', ')} · changed at the root: ${outside.join(', ')}`;
      },
    },
    {
      code: 'angular.json → projects["ninja-ui"]',
      run: async () => {
        const { project } = (await loadSchematics()).library;
        return `projectType "${project.projectType}", prefix "${project.prefix}", build builder "${project.architect.build.builder}"`;
      },
    },
    {
      code: 'The library package.json "exports" and src/public-api.ts',
      run: async () => {
        const pkg = await json<{ exports: Record<string, string> }>('ninja-ui/package.json');
        const api = fileEnding((await loadSchematics()).commands['library'], 'public-api.ts');
        const lines = api.split('\n').filter((line) => line.startsWith('export'));
        return `exports ${JSON.stringify(pkg.exports)} · public-api.ts: ${lines.join(' ')}`;
      },
    },
    {
      code: "The library's own package.json",
      run: async () => {
        const pkg = await json<{
          peerDependencies: Record<string, string>;
          dependencies?: Record<string, string>;
          sideEffects: boolean;
        }>('ninja-ui/package.json');
        return `peerDependencies ${JSON.stringify(pkg.peerDependencies)} · dependencies ${pkg.dependencies ? JSON.stringify(pkg.dependencies) : 'none'} · sideEffects ${pkg.sideEffects}`;
      },
    },
    {
      code: 'The root tsconfig.json paths, and whether the root package.json changed',
      run: async () => {
        const facts = await loadSchematics();
        const changed = '/package.json' in facts.commands['library'].files;
        return `paths: ${JSON.stringify(facts.library.paths)} · root package.json changed: ${changed ? 'yes' : 'no'}`;
      },
    },
    {
      code: 'The generated component, and the compilation mode of each build configuration',
      run: async () => {
        const library = (await loadSchematics()).commands['library'];
        const code = fileEnding(library, 'lib/ninja-ui.ts');
        const { configurations } = (await loadSchematics()).library.project.architect.build;
        const mode = (name: string) =>
          configurations?.[name]?.['compilationMode'] ?? 'not set (the builder uses "partial")';
        return `${exported(code)}, selector ${code.match(/selector: '([^']+)'/)![1]} · production: ${mode('production')} · development: ${mode('development')}`;
      },
    },
    {
      code: 'A published library in the Angular Package Format: node_modules/@angular/cdk/package.json',
      run: async () => {
        const { apf } = await loadSchematics();
        return `${apf.name} ${apf.version}: type "${apf.type}", sideEffects ${apf.sideEffects}, ${apf.entryPoints} entry points · "./overlay" → ${JSON.stringify(apf.overlay)} · peers: ${Object.keys(apf.peerDependencies).join(', ')}`;
      },
    },
  ];
}
