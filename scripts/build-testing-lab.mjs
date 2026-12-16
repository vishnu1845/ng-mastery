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
import { qualityFacts } from './quality-facts.mjs';
import { schematicsFacts } from './schematics-facts.mjs';
import { whatsNewFacts } from './whatsnew-facts.mjs';

const root = resolve(import.meta.dirname, '..');
const outdir = join(root, 'public/testing-lab');
const entries = {
  'testbed-lab': 'src/app/topics/43-testing-basics/_lab/testbed-lab.ts',
  'vitest-lab': 'src/app/topics/43-testing-basics/_lab/vitest-lab.ts',
  'advanced-lab': 'src/app/topics/44-testing-advanced/_lab/advanced-lab.ts',
};

rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });

/** Angular's compiler plugin, for development (the labs) or production (the remote). */
const angularPlugin = (production) =>
  createCompilerPlugin(
    {
      sourcemap: false,
      tsconfig: join(root, 'tsconfig.lab.json'),
      advancedOptimizations: production,
      incremental: false,
      includeTestMetadata: !production,
    },
    {
      workspaceRoot: root,
      optimization: production,
      inlineFonts: false,
      sourcemap: false,
      outputNames: { bundles: '[name]', media: '[name]' },
      target: [],
      inlineStyleLanguage: 'css',
      cacheOptions: { enabled: false, basePath: join(root, '.angular/cache'), path: '' },
    },
  );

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
  plugins: [angularPlugin(false)],
});

// SECTION THE MICRO-FRONTEND (topic 50)
// Another team's app: one self-contained file with its own copy of Angular, built for
// production (minified, ngDevMode off) like a real remote would be.
const remote = await build({
  absWorkingDir: root,
  entryPoints: { 'remote-menu': 'src/app/topics/50-architecture/_lab/remote-menu.ts' },
  outdir,
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  minify: true,
  metafile: true,
  logLevel: 'warning',
  entryNames: '[name]-[hash]',
  conditions: ['es2020', 'es2015', 'module'],
  mainFields: ['es2020', 'es2015', 'browser', 'module', 'main'],
  define: { ngDevMode: 'false', ngJitMode: 'false', ngI18nClosureMode: 'false' },
  plugins: [angularPlugin(true)],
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
const [remoteFile] = Object.keys(remote.metafile.outputs);
manifest['remote-menu'] = basename(remoteFile);
writeFileSync(join(outdir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

// SECTION GENERATOR, CODE-QUALITY AND MIGRATION OUTPUT (topics 50 and 51)
writeFileSync(join(outdir, 'schematics.json'), JSON.stringify(await schematicsFacts(root)) + '\n');
writeFileSync(join(outdir, 'quality.json'), JSON.stringify(await qualityFacts(root)) + '\n');
writeFileSync(join(outdir, 'whatsnew.json'), JSON.stringify(await whatsNewFacts(root)) + '\n');

const bytes = Object.values(result.metafile.outputs).reduce((sum, output) => sum + output.bytes, 0);
console.log(
  `testing lab: ${Object.keys(result.metafile.outputs).length} files, ${(bytes / 1024).toFixed(0)} kB`,
);
