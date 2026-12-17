// SECTION WHAT THE INSTALLED ANGULAR SAYS ABOUT ITSELF
// Topic 51 (what's new and migrations) reads facts from the installed packages instead of blog
// posts: the status tags in the type definitions (`@publicApi 20.0` = stable since 20.0), the real
// `ng generate` and `ng update` migrations run on small sample apps, the version ranges, and the
// AI helpers of the CLI. Runs during the lab build and saves /testing-lab/whatsnew.json.

import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);

// API STATUS: the JSDoc tags on each public symbol

// Only symbols whose docs carry a tag: the version after @publicApi is when it became stable
const APIS = [
  [
    '@angular/core',
    [
      'effect',
      'linkedSignal',
      'output',
      'model',
      'viewChild',
      'resource',
      'provideZonelessChangeDetection',
    ],
  ],
  ['@angular/core/rxjs-interop', ['takeUntilDestroyed', 'rxResource']],
  ['@angular/common/http', ['httpResource']],
  ['@angular/common', ['NgIf', 'NgForOf', 'NgSwitch']],
  ['@angular/forms/signals', ['form']],
  ['@angular/platform-browser', ['withIncrementalHydration']],
  ['@angular/router', ['withViewTransitions', 'withErrorBoundaries']],
];

/** Every .d.ts file of a package's types/ folder. */
function typeFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return typeFiles(path);
    return name.endsWith('.d.ts') ? [path] : [];
  });
}

function apiStatus(root) {
  const result = {};
  const sources = new Map();
  for (const [entry, names] of APIS) {
    const pkg = entry.split('/').slice(0, 2).join('/');
    if (!sources.has(pkg)) {
      sources.set(
        pkg,
        typeFiles(join(root, 'node_modules', pkg, 'types'))
          .map((file) => readFileSync(file, 'utf8'))
          .join('\n'),
      );
    }
    const text = sources.get(pkg);
    for (const name of names) {
      const declaration = new RegExp(
        `(/\\*\\*(?:(?!\\*/)[\\s\\S])*?\\*/)\\s*(?:export\\s+)?declare\\s+(?:abstract\\s+)?(?:function|class|const|enum)\\s+${name}\\b`,
      );
      const doc = text.match(declaration)?.[1] ?? '';
      const tags = [
        ...doc.matchAll(/@(publicApi|developerPreview|experimental|deprecated)\b[ \t]*([^\n]*)/g),
      ].map(([, tag, rest]) => {
        const version = rest.match(/^v?(\d+\.\d+)/)?.[1];
        return {
          tag,
          version: version ?? null,
          text: version
            ? null
            : rest
                .replace(/\*\/.*$/, '')
                .trim()
                .slice(0, 120) || null,
        };
      });
      result[`${entry}:${name}`] = tags;
    }
  }
  return result;
}

// VERSION RANGES: what an upgrade must move together

function versions(root) {
  const read = (name) =>
    JSON.parse(readFileSync(join(root, 'node_modules', name, 'package.json'), 'utf8'));
  const core = read('@angular/core');
  const compilerCli = read('@angular/compiler-cli');
  const cli = read('@angular/cli');
  return {
    core: core.version,
    cli: cli.version,
    corePeers: core.peerDependencies,
    corePeersOptional: Object.keys(core.peerDependenciesMeta ?? {}).filter(
      (name) => core.peerDependenciesMeta[name].optional,
    ),
    typescript: compilerCli.peerDependencies.typescript,
    node: cli.engines?.node ?? null,
    updateMigrations: core['ng-update']?.migrations ?? null,
  };
}

// NG UPDATE: its flags, and the error it prints when asked to skip a major version

// Since 22.3 the CLI ships as bundled chunks with hashed names: find the one holding a marker
function cliSource(root, marker) {
  const dir = join(root, 'node_modules/@angular/cli/lib');
  for (const name of readdirSync(dir).filter((file) => file.endsWith('.js'))) {
    const source = readFileSync(join(dir, name), 'utf8');
    if (source.includes(marker)) return source;
  }
  throw new Error(`No @angular/cli chunk contains "${marker}"`);
}

// `.option('name'` or `.option("name"`
const OPTION = /\.option\(['"]([\w-]+)['"]/g;

function updateCommand(root) {
  const source = cliSource(root, 'nextMajorVersionFromCurrent');
  const start = source.indexOf('const nextMajorVersionFromCurrent');
  const block = source.slice(start, source.indexOf('return 1;', start));
  // the message, filled in the way the CLI fills it for an app on v18 that asks for v22
  const message = [...block.matchAll(/`([^`]*)`/g)]
    .map((match) => match[1])
    .join('')
    .replaceAll('${name}', '@angular/core')
    .replaceAll('${nextMajorVersionFromCurrent}', '19')
    .replaceAll('${currentMajorVersion}', '18')
    .replaceAll('\\n', '\n');
  return {
    options: [...source.matchAll(OPTION)].map((match) => match[1]),
    oneMajorAtATime: source.includes('toBeInstalledMajorVersion - currentMajorVersion > 1'),
    message,
  };
}

// THE CLI'S AI HELPERS: `ng mcp` tools and `ng new --ai-config`

function mcpTools(root) {
  const source = cliSource(root, 'EXPERIMENTAL_TOOLS');
  // Each tool is `declareTool({ name: "…", …, isReadOnly: …, isLocalOnly: …, factory`
  const tools = [
    ...source.matchAll(
      /= declareTool\(\{\s*name: "([\w-]+)"[\s\S]*?isReadOnly: (true|false),\s*isLocalOnly: (true|false)/g,
    ),
  ].map(([, name, readOnly, localOnly]) => ({
    name,
    readOnly: readOnly === 'true',
    localOnly: localOnly === 'true',
  }));
  const experimental = source.match(/EXPERIMENTAL_TOOLS = \[([^\]]*)\]/)?.[1].trim() ?? '';
  return {
    tools: tools.sort((a, b) => a.name.localeCompare(b.name)),
    experimentalEmpty: experimental === '',
    /** The flags of `ng mcp` */
    options: [...source.matchAll(OPTION)].map((match) => match[1]),
  };
}

// RUNNING MIGRATIONS: the real schematics, on sample apps written to a temp folder
// (the migrations read tsconfig files from the disk, so the tree must exist there too)

async function onDisk(root, tree, run) {
  // Inside node_modules/.cache: the migrations read every file under the working folder from the
  // tree, so the real packages must sit above it (module resolution walks up to them)
  const cache = join(root, 'node_modules/.cache');
  mkdirSync(cache, { recursive: true });
  const dir = mkdtempSync(join(cache, 'ng-mastery-migration-'));
  tree.visit((file) => {
    const target = join(dir, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, tree.readContent(file));
  });
  const cwd = process.cwd();
  process.chdir(dir);
  try {
    return await run();
  } finally {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  }
}

const APP = '/projects/shop/src/app';

const ORDER_CARD = `import { Component, ContentChildren, EventEmitter, Input, Output, QueryList, ViewChild, ElementRef } from '@angular/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { Cart } from './cart';

@Component({
  selector: 'app-order-card',
  imports: [NgIf, NgFor, NgClass],
  template: \`
    <h3 [ngClass]="{ done: served }">{{ guest }}</h3>
    <p *ngIf="open; else closed">Open</p>
    <ng-template #closed><p>Closed</p></ng-template>
    <ul>
      <li *ngFor="let dish of dishes; let i = index">{{ i + 1 }}. {{ dish }}</li>
    </ul>
    <input #note />
    <app-badge></app-badge>
  \`,
})
export class OrderCard {
  @Input() guest = 'Naruto';
  @Input({ required: true }) table!: number;
  @Output() ordered = new EventEmitter<string>();
  @ViewChild('note') note?: ElementRef<HTMLInputElement>;
  @ContentChildren('dish') dishItems!: QueryList<ElementRef>;
  served = false;
  open = true;
  dishes = ['Miso ramen', 'Gyoza'];

  constructor(private cart: Cart) {}

  order(dish: string): void {
    this.ordered.emit(dish);
  }
}
`;

const CART = `import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Cart {
  readonly items: string[] = [];
}
`;

/** `ng generate @angular/core:<name>`: before and after, one migration at a time on a fresh copy. */
const GENERATE = [
  ['control-flow-migration', {}],
  ['signal-input-migration', {}],
  ['output-migration', {}],
  ['signal-queries-migration', {}],
  ['inject-migration', {}],
  ['service-migration', {}],
  ['self-closing-tags-migration', {}],
  ['ngclass-to-class-migration', {}],
];

/** An NgModule app, the way `ng new --no-standalone` used to write it. */
const MODULE_APP = {
  [`${APP}/app-module.ts`]: `import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { App } from './app';
import { MenuList } from './menu-list';

@NgModule({
  declarations: [App, MenuList],
  imports: [BrowserModule],
  bootstrap: [App],
})
export class AppModule {}
`,
  [`${APP}/app.ts`]: `import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: false,
  template: '<h1>Ichiraku</h1><app-menu-list></app-menu-list>',
})
export class App {}
`,
  [`${APP}/menu-list.ts`]: `import { Component } from '@angular/core';

@Component({
  selector: 'app-menu-list',
  standalone: false,
  template: '<li *ngFor="let dish of dishes">{{ dish }}</li>',
})
export class MenuList {
  dishes = ['Miso ramen', 'Gyoza'];
}
`,
  '/projects/shop/src/main.ts': `import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app-module';

platformBrowser().bootstrapModule(AppModule);
`,
};

async function migrations(root) {
  const { SchematicTestRunner } = require('@angular-devkit/schematics/testing');
  const cli = new SchematicTestRunner(
    '@schematics/angular',
    join(root, 'node_modules/@schematics/angular/collection.json'),
  );
  const generate = new SchematicTestRunner(
    '@angular/core',
    join(root, 'node_modules/@angular/core/schematics/collection.json'),
  );
  const update = new SchematicTestRunner(
    '@angular/core',
    join(root, 'node_modules/@angular/core/schematics/migrations.json'),
  );
  const quiet = (runner) => runner.logger.subscribe(() => {});
  [cli, generate, update].forEach(quiet);

  const workspace = async (options = {}) => {
    let tree = await cli.runSchematic('workspace', {
      name: 'ws',
      newProjectRoot: 'projects',
      version: '22.0.0',
    });
    return cli.runSchematic('application', { name: 'shop', skipTests: true, ...options }, tree);
  };
  const descriptions = (file) =>
    Object.fromEntries(
      Object.entries(require(file).schematics).map(([name, value]) => [
        name,
        { description: value.description, version: value.version ?? null, hidden: !!value.hidden },
      ]),
    );

  const facts = {
    generateList: descriptions(join(root, 'node_modules/@angular/core/schematics/collection.json')),
    updateList: descriptions(join(root, 'node_modules/@angular/core/schematics/migrations.json')),
    generate: {},
    update: {},
    standalone: {},
  };

  // One code migration at a time, each on a fresh copy of the same component
  for (const [name, options] of GENERATE) {
    let tree = await workspace();
    tree.create(`${APP}/order-card.ts`, ORDER_CARD);
    tree.create(`${APP}/cart.ts`, CART);
    tree = await onDisk(root, tree, () => generate.runSchematic(name, options, tree));
    facts.generate[name] = {
      card: tree.readContent(`${APP}/order-card.ts`),
      cart: tree.readContent(`${APP}/cart.ts`),
    };
  }
  facts.generate.before = { card: ORDER_CARD, cart: CART };

  // ng update to v22: an app written for v21 (no changeDetection line, no strictTemplates)
  {
    let tree = await workspace();
    tree.create(`${APP}/order-card.ts`, ORDER_CARD);
    const before = {
      card: tree.readContent(`${APP}/order-card.ts`),
      tsconfig: tree.readContent('/projects/shop/tsconfig.app.json'),
    };
    for (const name of ['change-detection-eager', 'strict-templates-default']) {
      tree = await update.runSchematic(name, {}, tree); // these read the tree only
    }
    facts.update = {
      before,
      card: tree.readContent(`${APP}/order-card.ts`),
      app: tree.readContent(`${APP}/app.ts`),
      tsconfig: tree.readContent('/projects/shop/tsconfig.app.json'),
    };
  }

  // ng generate @angular/core:standalone, its three modes in order
  {
    let tree = await workspace();
    for (const file of [
      `${APP}/app.ts`,
      `${APP}/app.config.ts`,
      `${APP}/app.html`,
      `${APP}/app.css`,
      '/projects/shop/src/main.ts',
    ]) {
      if (tree.exists(file)) tree.delete(file);
    }
    for (const [file, content] of Object.entries(MODULE_APP)) tree.create(file, content);
    const files = () => {
      const result = {};
      for (const file of visited(tree)) {
        if (file.startsWith('/projects/shop/src/') && file.endsWith('.ts'))
          result[file.replace('/projects/shop/src/', '')] = tree.readContent(file);
      }
      return result;
    };
    facts.standalone.before = files();
    facts.standalone.warnings = [];
    const consoleError = console.error;
    // the migration reports what it could not resolve with console.error: keep those lines as facts
    console.error = (...parts) =>
      facts.standalone.warnings.push(
        parts.join(' ').replace(/'[^']*ng-mastery-migration-[^/]+\//g, "'"),
      );
    // the signal migrations leave compiler-cli's file system set to the schematic tree's, which
    // breaks Windows paths here: give it the real one back
    const { setFileSystem, NodeJSFileSystem } = await import('@angular/compiler-cli');
    setFileSystem(new NodeJSFileSystem());
    try {
      for (const mode of ['convert-to-standalone', 'prune-ng-modules', 'standalone-bootstrap']) {
        tree = await onDisk(root, tree, () =>
          generate.runSchematic('standalone-migration', { mode, path: './' }, tree),
        );
        facts.standalone[mode] = files();
      }
    } finally {
      console.error = consoleError;
    }
  }

  // ng new --ai-config: the files it adds for each AI assistant
  {
    const workspace = () =>
      cli.runSchematic('workspace', { name: 'ws', newProjectRoot: 'projects', version: '22.0.0' });
    const before = new Set();
    (await workspace()).visit((file) => before.add(file));
    facts.aiConfig = { files: {}, byTool: {} };
    for (const tool of ['claude-code', 'cursor', 'gemini-cli', 'open-ai-codex', 'vscode']) {
      const tree = await cli.runSchematic('ai-config', { tool: [tool] }, await workspace());
      // the rules file first, then the MCP settings
      const added = visited(tree)
        .filter((file) => !before.has(file))
        .sort((a, b) => Number(!a.endsWith('.md')) - Number(!b.endsWith('.md')));
      facts.aiConfig.byTool[tool] = added;
      for (const file of added) facts.aiConfig.files[file] = tree.readContent(file);
    }
  }
  return facts;
}

/** Every path in a schematic tree, sorted by code unit: the tree's own order differs by OS. */
function visited(tree) {
  const paths = [];
  tree.visit((file) => paths.push(file));
  return paths.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

export async function whatsNewFacts(root) {
  const facts = {
    api: apiStatus(root),
    versions: versions(root),
    update: updateCommand(root),
    mcp: mcpTools(root),
    migrations: await migrations(root),
  };
  // Some templates have Windows line endings on Windows: the same facts on every machine
  return JSON.parse(JSON.stringify(facts).replaceAll('\\r\\n', '\\n'));
}
