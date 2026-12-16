// SECTION WHAT THE CODE-QUALITY TOOLS REALLY SAY
// Topic 50's code-quality lesson shows what TypeScript, ESLint and Prettier report for small
// snippets. Shipping those tools to the browser would cost megabytes, so this runs the installed
// versions during the build, with this repo's own config files, and saves what they said.

import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);

// TYPESCRIPT: the same snippets with strict off, then with the options `ng new` writes

const TS_SNIPPETS = {
  'implicit-any': `export function total(order) {\n  return order.price * order.count;\n}`,
  'null-to-string': `export let guest: string = null;`,
  'map-get': `const bowls = new Map<string, number>([['Naruto', 3]]);\nexport const count: number = bowls.get('Naruto');`,
  'index-signature': `const prices: Record<string, number> = { miso: 980 };\nexport const miso = prices.miso;`,
  'missing-override': `class Ramen {\n  price() { return 900; }\n}\nexport class Miso extends Ramen {\n  price() { return 980; }\n}`,
  'missing-return': `export function size(bowls: number) {\n  if (bowls > 2) {\n    return 'large';\n  }\n}`,
};

/** Parsed lib files, shared by every program. */
const libs = new Map();

function typeErrors(ts, code, options) {
  const file = '/snippet.ts';
  const host = ts.createCompilerHost(options);
  const readFile = host.readFile.bind(host);
  host.readFile = (name) => (name === file ? code : readFile(name));
  host.fileExists = (name) => name === file || ts.sys.fileExists(name);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (name, version) => {
    if (name === file) return ts.createSourceFile(name, code, version);
    if (!libs.has(name)) libs.set(name, getSourceFile(name, version));
    return libs.get(name);
  };
  const program = ts.createProgram([file], { ...options, noEmit: true }, host);
  return ts
    .getPreEmitDiagnostics(program)
    .filter((diagnostic) => diagnostic.file?.fileName === file)
    .map(
      (diagnostic) =>
        `TS${diagnostic.code}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')}`,
    );
}

// ESLINT: this repo's eslint.config.js (typescript-eslint + angular-eslint)

const LINT_SNIPPETS = {
  'any-and-unused': [
    'src/app/snippet.ts',
    `export function price(order: any) {\n  const tax = 0.1;\n  return order.total;\n}\n`,
  ],
  'component-rules': [
    'src/app/snippet.ts',
    `import { Component, EventEmitter, Output } from '@angular/core';\n\n@Component({ selector: 'ramen-card', standalone: false, template: '' })\nexport class RamenCard {\n  @Output() onOrder = new EventEmitter<string>();\n\n  ngOnInit() {}\n}\n`,
  ],
  'template-a11y': [
    'src/app/snippet.html',
    `<img src="miso.png">\n<div (click)="order()">Order</div>\n`,
  ],
};

// PRETTIER: this repo's .prettierrc

const PRETTIER_SNIPPETS = {
  ts: [
    'src/app/snippet.ts',
    `const order={guest:"Naruto",dish:"Miso ramen",extras:["egg","chashu","nori"],paid:false}\n`,
  ],
  html: [
    'src/app/snippet.html',
    `<ul>@for (bowl of bowls(); track bowl.id) {<li class="bowl" [class.done]="bowl.done">{{bowl.dish}}</li>}</ul>\n`,
  ],
};

export async function qualityFacts(root) {
  const ts = require(join(root, 'node_modules/typescript'));
  const { ESLint } = require(join(root, 'node_modules/eslint'));
  const prettier = await import('prettier');

  // The options `ng new` writes, read from a workspace the real schematic generates
  const { SchematicTestRunner } = require('@angular-devkit/schematics/testing');
  const runner = new SchematicTestRunner(
    '@schematics/angular',
    join(root, 'node_modules/@schematics/angular/collection.json'),
  );
  const tree = await runner.runSchematic('workspace', {
    name: 'shop',
    newProjectRoot: 'projects',
    version: '22.0.0',
  });
  const generated = JSON.parse(
    tree.readContent('/tsconfig.json').replace(/^\s*\/\*[\s\S]*?\*\/\s*$/gm, ''),
  );
  const ngNew = generated.compilerOptions;
  const parsed = ts.convertCompilerOptionsFromJson(
    { ...ngNew, moduleResolution: 'bundler', lib: ['es2022'] },
    root,
  ).options;
  const base = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ES2022,
    lib: ['lib.es2022.d.ts'],
  };

  const typescript = {
    version: ts.version,
    ngNew,
    angularCompilerOptions: generated.angularCompilerOptions,
    snippets: {},
  };
  for (const [id, code] of Object.entries(TS_SNIPPETS)) {
    typescript.snippets[id] = {
      code,
      strictOff: typeErrors(ts, code, { ...base, strict: false }),
      defaults: typeErrors(ts, code, base),
      ngNew: typeErrors(ts, code, parsed),
    };
  }

  const eslint = new ESLint({ cwd: root });
  const lint = { version: ESLint.version, snippets: {} };
  for (const [id, [filePath, code]] of Object.entries(LINT_SNIPPETS)) {
    const [result] = await eslint.lintText(code, { filePath: join(root, filePath) });
    lint.snippets[id] = {
      code,
      messages: result.messages.map((message) => ({
        line: message.line,
        rule: message.ruleId,
        severity: message.severity === 2 ? 'error' : 'warning',
        message: message.message,
      })),
    };
  }

  const format = { version: prettier.version, snippets: {} };
  for (const [id, [filePath, code]] of Object.entries(PRETTIER_SNIPPETS)) {
    const path = join(root, filePath);
    const options = { ...(await prettier.resolveConfig(path)), filepath: path };
    const once = await prettier.format(code, options);
    const twice = await prettier.format(once, options);
    format.snippets[id] = {
      code,
      output: once,
      stable: once === twice,
      check: await prettier.check(once, options),
    };
  }

  return { typescript, lint, format };
}
