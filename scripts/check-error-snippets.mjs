// Compiles every snippet in the error index with the real Angular compiler:
//   build errors and warnings: the broken code must report exactly the stored message,
//   runtime errors: both snippets must compile cleanly (the error only happens at runtime),
//   every fixed snippet: no errors and no warnings at all.
//
// Run: npm run check:errors          (add --print to see every message the compiler reports)

import { performCompilation } from '@angular/compiler-cli';
import ts from 'typescript';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ANGULAR_ERRORS } from '../src/app/errors/angular-errors.ts';

const PRINT = process.argv.includes('--print');
const ONLY = process.argv.find((arg) => /^(NG|TS)\d{4,5}$/i.test(arg))?.toUpperCase();

// Inside node_modules, so '@angular/core' resolves from the project's own node_modules
const WORK_DIR = resolve('node_modules/.cache/error-snippets');

// IMPORTS: every snippet gets these, minus any name the snippet imports itself
const AVAILABLE = {
  '@angular/core': [
    'AfterViewInit',
    'ChangeDetectionStrategy',
    'Component',
    'DestroyRef',
    'Directive',
    'ElementRef',
    'Injectable',
    'InjectionToken',
    'Injector',
    'OnInit',
    'Service',
    'ViewContainerRef',
    'afterNextRender',
    'computed',
    'effect',
    'forwardRef',
    'inject',
    'input',
    'inputBinding',
    'model',
    'output',
    'signal',
    'viewChild',
  ],
  '@angular/common': ['NgFor', 'NgIf', 'UpperCasePipe'],
};

const COMPILER_OPTIONS = {
  strict: true,
  noImplicitOverride: true,
  noPropertyAccessFromIndexSignature: true,
  noImplicitReturns: true,
  noFallthroughCasesInSwitch: true,
  skipLibCheck: true,
  experimentalDecorators: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.Preserve,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  noEmit: true,
  types: [],
  // The same Angular checks as this project's tsconfig.json
  strictInjectionParameters: true,
  strictInputAccessModifiers: true,
  strictTemplates: true,
};

// COMPILE ONE SNIPPET
function compile(name, source) {
  const ownImports = new Set(
    [...source.matchAll(/import\s*\{([^}]+)\}/g)].flatMap((match) =>
      match[1].split(',').map((part) => part.trim()),
    ),
  );
  const prelude = Object.entries(AVAILABLE)
    .map(([from, names]) => {
      const missing = names.filter((item) => !ownImports.has(item));
      return missing.length ? `import { ${missing.join(', ')} } from '${from}';` : '';
    })
    .join('\n');

  // The snippet's own import lines must come first in a module
  const imports = source.match(/^import .*$/gm) ?? [];
  const body = source.replace(/^import .*$/gm, '');
  const file = join(WORK_DIR, `${name}.ts`);
  writeFileSync(file, [...imports, prelude, body].join('\n'));

  const { diagnostics } = performCompilation({
    rootNames: [file],
    options: COMPILER_OPTIONS,
    emitFlags: 0,
  });
  return diagnostics.map((diagnostic) => ({
    code: diagnostic.code < 0 ? `NG${String(-diagnostic.code).slice(2)}` : `TS${diagnostic.code}`,
    severity: diagnostic.category === ts.DiagnosticCategory.Error ? 'error' : 'warning',
    message: cleanMessage(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')),
  }));
}

/** "NG8109: user is … user()}. Find more at https://…" → "user is … user()}." */
function cleanMessage(text) {
  return text
    .replace(/^(NG|TS)\d{4,5}:\s*/, '')
    .replace(/\s*Find more at \S+$/, '')
    .trim();
}

function describe(diagnostics) {
  return diagnostics.map((d) => `      ${d.severity} ${d.code}: ${d.message}`).join('\n');
}

// RUN
rmSync(WORK_DIR, { recursive: true, force: true });
mkdirSync(WORK_DIR, { recursive: true });

const failures = [];
let checked = 0;
const started = Date.now();

for (const entry of ANGULAR_ERRORS) {
  if (ONLY && entry.code !== ONLY) continue;

  entry.cases.forEach((errorCase, index) => {
    const label = `${entry.code}${entry.cases.length > 1 ? ` #${index + 1}` : ''}`;
    const setup = errorCase.setup ? `${errorCase.setup}\n\n` : '';
    const broken = compile(`${entry.code}-${index}-broken`, setup + errorCase.broken);
    const fixed = compile(`${entry.code}-${index}-fixed`, setup + errorCase.fixed);
    const problems = [];

    if (entry.kind === 'runtime') {
      if (broken.length) problems.push(`broken code should compile cleanly:\n${describe(broken)}`);
    } else if (entry.retiredIn) {
      // A retired warning: the installed compiler must no longer report it
      if (broken.some((d) => d.code === entry.code)) {
        problems.push(
          `${entry.code} is marked retired in ${entry.retiredIn}, but it is still reported`,
        );
      }
    } else {
      const severity = entry.kind === 'build' ? 'error' : 'warning';
      const match = broken.find((d) => d.code === entry.code && d.severity === severity);
      if (!match) {
        problems.push(
          `expected ${severity} ${entry.code}, the compiler reported:\n${describe(broken)}`,
        );
      } else if (match.message !== errorCase.message) {
        problems.push(
          `message changed:\n      stored:   ${errorCase.message}\n      compiler: ${match.message}`,
        );
      }
      if (PRINT && match) console.log(`${label}\n${match.message}\n`);
    }

    if (fixed.length) problems.push(`fixed code should compile cleanly:\n${describe(fixed)}`);

    checked++;
    if (problems.length) {
      failures.push(label);
      console.log(`✗ ${label} ${entry.title}\n    ${problems.join('\n    ')}`);
    } else if (!PRINT) {
      console.log(`✓ ${label} ${entry.title}`);
    }
  });
}

rmSync(WORK_DIR, { recursive: true, force: true });
const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.log(
  `\n${checked - failures.length} of ${checked} snippets match the compiler (${seconds}s)`,
);
if (failures.length) {
  console.log(`Failed: ${failures.join(', ')}`);
  process.exit(1);
}
