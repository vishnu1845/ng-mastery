// SECTION THE TESTING LAB BUNDLE
// The testing lessons run the real TestBed and Vitest in the page. Bundling them into the app
// would pull Angular's JIT internals into the shared core chunk every page loads, so they get
// their own bundle, built like `ng test` builds its own: AOT-compiled with Angular's compiler
// plugin, in development mode (as tests run), with its own copy of Angular.
// Output: public/testing-lab/ (git-ignored), plus manifest.json naming the hashed entry files.

import { build } from 'esbuild';
import { createCompilerPlugin } from '@angular/build/private';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const outdir = join(root, 'public/testing-lab');
const entries = {
  'testbed-lab': 'src/app/topics/43-testing-basics/_lab/testbed-lab.ts',
  'vitest-lab': 'src/app/topics/43-testing-basics/_lab/vitest-lab.ts',
  'advanced-lab': 'src/app/topics/44-testing-advanced/_lab/advanced-lab.ts',
};

rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });

const result = await build({
  absWorkingDir: root,
  entryPoints: entries,
  outdir,
  bundle: true,
  splitting: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  // whitespace and syntax only: error messages keep the real class names, as in `ng test`
  minifyWhitespace: true,
  minifySyntax: true,
  metafile: true,
  logLevel: 'warning',
  entryNames: '[name]-[hash]',
  chunkNames: 'chunk-[hash]',
  conditions: ['es2020', 'es2015', 'module'],
  mainFields: ['es2020', 'es2015', 'browser', 'module', 'main'],
  // Node built-ins some Vitest helpers mention but never call in a browser
  external: ['node:*'],
  plugins: [
    createCompilerPlugin(
      {
        sourcemap: false,
        tsconfig: join(root, 'tsconfig.lab.json'),
        advancedOptimizations: false,
        incremental: false,
        includeTestMetadata: true,
      },
      {
        workspaceRoot: root,
        optimization: false,
        inlineFonts: false,
        sourcemap: false,
        outputNames: { bundles: '[name]', media: '[name]' },
        target: [],
        inlineStyleLanguage: 'css',
        cacheOptions: { enabled: false, basePath: join(root, '.angular/cache'), path: '' },
      },
    ),
  ],
});

// SECTION MANIFEST
const manifest = {};
for (const [file, output] of Object.entries(result.metafile.outputs)) {
  if (output.entryPoint) {
    const name = Object.keys(entries).find((key) =>
      output.entryPoint.endsWith(basename(entries[key])),
    );
    if (name) manifest[name] = basename(file);
  }
}
writeFileSync(join(outdir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
const bytes = Object.values(result.metafile.outputs).reduce((sum, output) => sum + output.bytes, 0);
console.log(
  `testing lab: ${Object.keys(result.metafile.outputs).length} files, ${(bytes / 1024).toFixed(0)} kB`,
);
