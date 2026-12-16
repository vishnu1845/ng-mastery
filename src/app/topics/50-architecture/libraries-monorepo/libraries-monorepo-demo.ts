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
      code: 'ng-package.json and src/public-api.ts',
      run: async () => {
        const ngPackage = await json<{ dest: string; lib: { entryFile: string } }>(
          'ng-package.json',
        );
        const api = fileEnding((await loadSchematics()).commands['library'], 'public-api.ts');
        const lines = api.split('\n').filter((line) => line.startsWith('export'));
        return `dest "${ngPackage.dest}", entryFile "${ngPackage.lib.entryFile}" · public-api.ts: ${lines.join(' ')}`;
      },
    },
    {
      code: "The library's own package.json",
      run: async () => {
        const pkg = await json<{
          peerDependencies: Record<string, string>;
          dependencies: Record<string, string>;
          sideEffects: boolean;
        }>('ninja-ui/package.json');
        return `peerDependencies ${JSON.stringify(pkg.peerDependencies)} · dependencies ${JSON.stringify(pkg.dependencies)} · sideEffects ${pkg.sideEffects}`;
      },
    },
    {
      code: 'The root tsconfig.json paths and package.json devDependencies after ng g library',
      run: async () => {
        const facts = await loadSchematics();
        const root = JSON.parse(facts.commands['library'].files['/package.json']!) as {
          devDependencies: Record<string, string>;
        };
        return `paths: ${JSON.stringify(facts.library.paths)} · ng-packagr in devDependencies: ${root.devDependencies['ng-packagr'] ?? 'no'}`;
      },
    },
    {
      code: 'The generated component and the production tsconfig',
      run: async () => {
        const library = (await loadSchematics()).commands['library'];
        const code = fileEnding(library, 'lib/ninja-ui.ts');
        const prod = await json<{ angularCompilerOptions: { compilationMode: string } }>(
          'tsconfig.lib.prod.json',
        );
        return `${exported(code)}, selector ${code.match(/selector: '([^']+)'/)![1]} · tsconfig.lib.prod.json compilationMode "${prod.angularCompilerOptions.compilationMode}"`;
      },
    },
    {
      code: 'A published library built the same way: node_modules/@angular/cdk/package.json',
      run: async () => {
        const { apf } = await loadSchematics();
        return `${apf.name} ${apf.version}: type "${apf.type}", sideEffects ${apf.sideEffects}, ${apf.entryPoints} entry points · "./overlay" → ${JSON.stringify(apf.overlay)} · peers: ${Object.keys(apf.peerDependencies).join(', ')}`;
      },
    },
  ];
}
