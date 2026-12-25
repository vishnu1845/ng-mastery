// SECTION THE PRACTICE LAB
// Practice pages compile the reader's Angular code in the browser with the real compiler.
// That is far too heavy for the app bundle, so it is built on its own and loaded on demand:
//   compiler-*.js   the Angular compiler and TypeScript, for a Web Worker
//   types-*.json    the types of Angular, RxJS and the DOM the compiler checks against
//   ng-*.js ...     Angular itself in development mode (real error messages), for the preview frame
//   manifest.json   the current file names
// Output: public/practice-lab/ (git-ignored).

import { build } from 'esbuild';
import { createCompilerPlugin } from '@angular/build/private';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import ts from 'typescript';

const root = resolve(import.meta.dirname, '..');
const outdir = join(root, 'public/practice-lab');
const lab = join(root, 'src/app/practice/_lab');

rmSync(outdir, { recursive: true, force: true });
mkdirSync(outdir, { recursive: true });

const manifest = {};

// SECTION THE COMPILER WORKER
// Node built-ins the compiler imports but never needs for files in memory
const nodeStubs = {
  name: 'node-stubs',
  setup(esbuild) {
    esbuild.onResolve({ filter: /^path$/ }, () => ({
      path: join(root, 'node_modules/path-browserify/index.js'),
    }));
    const stubbed =
      /^(node:.*|fs|url|os|module|chokidar|yargs|@babel\/core|inspector|perf_hooks|crypto)$/;
    esbuild.onResolve({ filter: stubbed }, ({ path }) => ({ path, namespace: 'stub' }));
    esbuild.onLoad({ filter: /.*/, namespace: 'stub' }, ({ path }) => ({
      contents:
        path === 'module'
          ? 'module.exports = { createRequire: () => () => ({}) };'
          : path === 'url'
            ? 'module.exports = { fileURLToPath: (url) => String(url), pathToFileURL: (path) => path };'
            : 'module.exports = {};',
    }));
  },
};

const worker = await build({
  absWorkingDir: root,
  entryPoints: { compiler: join(lab, 'compiler-worker.ts') },
  outdir,
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  minify: true,
  metafile: true,
  logLevel: 'warning',
  entryNames: '[name]-[hash]',
  // Not a full `process`: TypeScript would take the page for Node.js and look for a disk
  define: { 'process.hrtime': 'noTime', 'process.memoryUsage': 'noMemory' },
  banner: { js: 'const noTime = () => [0, 0], noMemory = () => ({ heapUsed: 0 });' },
  plugins: [nodeStubs],
});
manifest.compiler = basename(Object.keys(worker.metafile.outputs)[0]);

// SECTION ANGULAR FOR THE PREVIEW
// Every package readers can import, sharing one copy of Angular through common chunks
const PACKAGES = [
  '@angular/core',
  '@angular/core/rxjs-interop',
  '@angular/common',
  '@angular/common/http',
  '@angular/forms',
  '@angular/forms/signals',
  '@angular/platform-browser',
  '@angular/router',
  'rxjs',
  'rxjs/operators',
];
const fileName = (name) => name.replace('@angular/', 'ng-').replaceAll('/', '-');

const runtime = await build({
  absWorkingDir: root,
  entryPoints: {
    ...Object.fromEntries(PACKAGES.map((name) => [fileName(name), name])),
    frame: join(lab, 'frame.ts'),
  },
  outdir,
  bundle: true,
  splitting: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  // whitespace and syntax only: errors keep the real class names
  minifyWhitespace: true,
  minifySyntax: true,
  metafile: true,
  logLevel: 'warning',
  entryNames: '[name]-[hash]',
  chunkNames: 'chunk-[hash]',
  conditions: ['es2020', 'es2015', 'module'],
  mainFields: ['es2020', 'es2015', 'browser', 'module', 'main'],
  plugins: [
    createCompilerPlugin(
      {
        sourcemap: false,
        tsconfig: join(root, 'tsconfig.lab.json'),
        advancedOptimizations: false,
        incremental: false,
        includeTestMetadata: false,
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
const entryFiles = Object.keys(runtime.metafile.outputs).filter(
  (file) => runtime.metafile.outputs[file].entryPoint,
);
const outputOf = (name) =>
  basename(entryFiles.find((file) => basename(file).replace(/-[A-Z0-9]{8}\.js$/, '') === name));
manifest.frame = outputOf('frame');
manifest.imports = Object.fromEntries(PACKAGES.map((name) => [name, outputOf(fileName(name))]));

// SECTION TYPES
const types = {};
const printer = ts.createPrinter({ removeComments: true });

/** The .d.ts without comments (half its size), keeping the references that load other files. */
function compact(path) {
  const text = readFileSync(path, 'utf8');
  const references = text.match(/^\/\/\/ <reference .*$/gm) ?? [];
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.ES2022, true);
  return [...references, printer.printFile(file)].join('\n').replace(/^ {4,}/gm, ' ');
}

function addTypes(folder, skip = /testing|upgrade/) {
  for (const entry of readdirSync(join(root, folder), { withFileTypes: true, recursive: true })) {
    const path = join(entry.parentPath, entry.name);
    const name = '/' + relative(root, path).replaceAll('\\', '/');
    if (entry.isFile() && name.endsWith('.d.ts') && !skip.test(name)) types[name] = compact(path);
  }
}

for (const name of ['core', 'common', 'forms', 'platform-browser', 'router']) {
  const folder = `node_modules/@angular/${name}`;
  addTypes(`${folder}/types`);
  types[`/${folder}/package.json`] = packageTypes(folder);
}
addTypes('node_modules/rxjs/dist/types', /testing|\/ajax\/|\/fetch\//);
types['/node_modules/rxjs/package.json'] = packageTypes('node_modules/rxjs');

/** Only what module resolution reads. */
function packageTypes(folder) {
  const { name, version, exports, types } = JSON.parse(
    readFileSync(join(root, folder, 'package.json'), 'utf8'),
  );
  return JSON.stringify({ name, version, exports, types });
}

const addLib = (name) => {
  const target = `/lib/${name}`;
  if (types[target]) return;
  types[target] = compact(join(root, 'node_modules/typescript/lib', name));
  for (const [, lib] of types[target].matchAll(/<reference lib="([^"]+)"/g)) {
    addLib(`lib.${lib}.d.ts`);
  }
};
['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts', 'lib.decorators.d.ts'].forEach(addLib);
addLib('lib.decorators.legacy.d.ts');

const json = JSON.stringify(types);
manifest.types = `types-${createHash('sha256').update(json).digest('hex').slice(0, 8)}.json`;
writeFileSync(join(outdir, manifest.types), json);

writeFileSync(join(outdir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

// SECTION COMPRESSED COPIES
// The compiler is 4.8 MB, and 1.1 MB as Brotli. src/server.ts sends the .br file when it can.
for (const name of readdirSync(outdir)) {
  if (name === 'manifest.json') continue;
  writeFileSync(join(outdir, `${name}.br`), brotliCompressSync(readFileSync(join(outdir, name))));
}

console.log(`practice lab: ${readdirSync(outdir).length} files`);
