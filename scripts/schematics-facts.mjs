// SECTION WHAT `ng generate` REALLY WRITES
// Topic 50 shows the files the installed Angular CLI generates. This runs the real schematics of
// @schematics/angular in memory (the same runner the CLI's own tests use) and saves what they
// wrote, so the lessons read today's output instead of a copy that can go stale.

import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);

/** Each command runs on the same workspace, one after another, like a developer would. */
const COMMANDS = [
  ['component', 'ng g component order-card', 'component', { name: 'order-card' }],
  [
    'component-2016',
    'ng g component menu-card --type=component',
    'component',
    { name: 'menu-card', type: 'component' },
  ],
  ['service', 'ng g service cart', 'service', { name: 'cart' }],
  [
    'service-injectable',
    'ng g service cart --injectable',
    'service',
    { name: 'menu', injectable: true },
  ],
  ['directive', 'ng g directive highlight', 'directive', { name: 'highlight' }],
  ['pipe', 'ng g pipe price', 'pipe', { name: 'price' }],
  ['guard', 'ng g guard auth', 'guard', { name: 'auth' }],
  ['interceptor', 'ng g interceptor auth', 'interceptor', { name: 'auth' }],
  ['module', 'ng g module orders --routing', 'module', { name: 'orders', routing: true }],
  [
    'module-component',
    'ng g component orders/order-list --standalone=false --module=orders',
    'component',
    { name: 'orders/order-list', standalone: false, module: 'orders' },
  ],
  ['library', 'ng g library ninja-ui', 'library', { name: 'ninja-ui' }],
];

/** Removes the comments the CLI puts on top of tsconfig.json, so it parses as JSON. */
const parseJsonc = (text) => JSON.parse(text.replace(/^\s*\/\*[\s\S]*?\*\/\s*$/gm, ''));

export async function schematicsFacts(root) {
  const { SchematicTestRunner } = require('@angular-devkit/schematics/testing');
  const collection = join(root, 'node_modules/@schematics/angular/collection.json');
  const runner = new SchematicTestRunner('@schematics/angular', collection);
  const version = require(join(root, 'node_modules/@schematics/angular/package.json')).version;

  let tree = await runner.runSchematic('workspace', {
    name: 'workspace',
    newProjectRoot: 'projects',
    version,
  });
  tree = await runner.runSchematic('application', { name: 'shop' }, tree);
  const angularJson = () => JSON.parse(tree.readContent('/angular.json'));

  // The same app with the old file names, in a workspace of its own
  let old = await runner.runSchematic('workspace', {
    name: 'old',
    newProjectRoot: 'projects',
    version,
  });
  old = await runner.runSchematic('application', { name: 'shop', fileNameStyleGuide: '2016' }, old);

  const facts = {
    version,
    app: {
      files: [...listFiles(tree)].filter((path) => path.startsWith('/projects/shop/src/app/')),
      schematics: angularJson().projects.shop.schematics ?? {},
      schematics2016: JSON.parse(old.readContent('/angular.json')).projects.shop.schematics ?? {},
      files2016: [...listFiles(old)].filter((path) => path.startsWith('/projects/shop/src/app/')),
    },
    commands: {},
  };

  for (const [id, command, schematic, options] of COMMANDS) {
    const before = snapshot(tree);
    const project = schematic === 'library' ? {} : { project: 'shop' };
    tree = await runner.runSchematic(schematic, { ...options, ...project }, tree);
    const files = {};
    // Sorted by code unit: the tree's own order differs between Windows and Linux
    const after = [...snapshot(tree)].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    for (const [path, content] of after) {
      if (before.get(path) === content) continue;
      // Long generated files the lessons don't show: keep the name only
      // The templates' line endings follow the OS: keep one kind, so every machine saves the same
      files[path] =
        /\.(spec\.ts|md)$/.test(path) || path === '/angular.json'
          ? null
          : content.replace(/\r\n/g, '\n');
    }
    facts.commands[id] = { command, files };
  }

  facts.library = {
    project: angularJson().projects['ninja-ui'],
    paths: parseJsonc(tree.readContent('/tsconfig.json')).compilerOptions.paths ?? null,
  };

  // A real published library, built with ng-packagr: the Angular Package Format
  const cdk = require(join(root, 'node_modules/@angular/cdk/package.json'));
  const entryPoints = Object.keys(cdk.exports).filter(
    (key) => !/\.css$|-prebuilt|schematics|package\.json/.test(key),
  );
  facts.apf = {
    name: cdk.name,
    version: cdk.version,
    type: cdk.type,
    sideEffects: cdk.sideEffects,
    module: cdk.module,
    typings: cdk.typings,
    entryPoints: entryPoints.length,
    overlay: cdk.exports['./overlay'],
    peerDependencies: cdk.peerDependencies,
  };
  return facts;
}

function listFiles(tree) {
  const paths = [];
  tree.visit((path) => paths.push(path));
  return paths.sort();
}

function snapshot(tree) {
  const files = new Map();
  tree.visit((path) => files.set(path, tree.readContent(path)));
  return files;
}
