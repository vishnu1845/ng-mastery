import { EmitFlags, performCompilation, type Program, setFileSystem } from '@angular/compiler-cli';
import ts from 'typescript';
import type {
  CompileResult,
  Problem,
  Suggestion,
  WorkerMessage,
  WorkerRequest,
} from './lab-messages';
import { guardLoops } from './guard-loops';
import { MemoryFileSystem } from './memory-file-system';
import { createSuggester } from './suggest';

// The real Angular compiler (the one `ng serve` uses), running in a Web Worker so typing and
// scrolling never freeze. It type-checks the reader's file and its templates against Angular's
// own types, which are loaded once from types.json.

const FILE = '/app/app.ts';
const OUTPUT = '/out/app.js';

const OPTIONS = {
  strict: true,
  noImplicitOverride: true,
  skipLibCheck: true,
  experimentalDecorators: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.Preserve,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  types: [],
  rootDir: '/app',
  outDir: '/out',
  noEmitOnError: false,
  strictInjectionParameters: true,
  strictInputAccessModifiers: true,
  strictTemplates: true,
};

const post = (message: WorkerMessage) => self.postMessage(message);
let files: Map<string, string>;
let previous: Program | undefined;
let suggest: ReturnType<typeof createSuggester> | undefined;
const parsed = new Map<string, ts.SourceFile>();

// START: load the types, then compile a tiny component so the first real run is quick
const ready = start();
ready.then(
  () => post({ kind: 'ready' }),
  (error: unknown) => post({ kind: 'failed', message: String(error) }),
);

self.addEventListener('message', async ({ data }: MessageEvent<WorkerRequest>) => {
  await ready;
  const { id, source } = data;
  if (data.kind === 'compile') {
    post({ kind: 'compiled', id, result: compile(source) });
  } else {
    // Made on first use: it needs its own copy of the program
    suggest ??= createSuggester(FILE, OPTIONS as never, files, sourceFile);
    let result: Suggestion[] = [];
    try {
      result = suggest(source, data.position);
    } catch {
      // Half-typed code can confuse the language service: no suggestions this time
    }
    post({ kind: 'suggested', id, result });
  }
});

async function start(): Promise<void> {
  const url = new URL(
    new URL(self.location.href).searchParams.get('types') ?? '',
    self.location.href,
  );
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url.pathname}: ${response.status}`);
  files = new Map(Object.entries((await response.json()) as Record<string, string>));
  setFileSystem(new MemoryFileSystem(files));
  compile(WARM_UP);
}

const WARM_UP = `import { Component, signal } from '@angular/core';
@Component({ selector: 'app-root', template: '{{ count() }}' })
export class App { readonly count = signal(0); }`;

function compile(source: string): CompileResult {
  const started = performance.now();
  files.set(FILE, source);
  parsed.delete(FILE);
  files.delete(OUTPUT);

  const { diagnostics, program } = performCompilation({
    rootNames: [FILE],
    options: OPTIONS as never,
    host: compilerHost(),
    oldProgram: previous,
    emitFlags: EmitFlags.Default,
    gatherDiagnostics: allProblems,
  });
  previous = program;

  const problems = diagnostics.map((item) => toProblem(item, source));
  const js = files.get(OUTPUT);
  const broken = js === undefined || problems.some((problem) => problem.severity === 'error');
  return {
    js: broken ? null : guardLoops(js),
    problems,
    ms: Math.round(performance.now() - started),
  };
}

/** Class and template problems together, so one run shows everything there is to fix. */
function allProblems(program: Program): readonly ts.Diagnostic[] {
  const syntax = program.getTsSyntacticDiagnostics();
  return syntax.length
    ? syntax
    : [...program.getTsSemanticDiagnostics(), ...program.getNgSemanticDiagnostics()];
}

/** Angular's and TypeScript's own files never change, so each is parsed only once. */
function sourceFile(path: string): ts.SourceFile | undefined {
  const known = parsed.get(path);
  if (known) return known;
  const text = files.get(path);
  if (text === undefined) return undefined;
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.ES2022, true);
  parsed.set(path, file);
  return file;
}

function compilerHost(): ts.CompilerHost {
  return {
    fileExists: (path) => files.has(path),
    readFile: (path) => files.get(path),
    getSourceFile: sourceFile,
    writeFile: (path, text) => files.set(path, text),
    getDefaultLibFileName: () => '/lib/lib.es2022.d.ts',
    getDefaultLibLocation: () => '/lib',
    getCurrentDirectory: () => '/',
    getCanonicalFileName: (path) => path,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
  };
}

function toProblem(item: ts.Diagnostic, source: string): Problem {
  // Template problems of an inline template point into the same file
  const inFile = item.file?.fileName === FILE;
  const from = inFile ? Math.min(item.start ?? 0, source.length) : 0;
  const to = inFile ? Math.min(from + (item.length ?? 1), source.length) : 0;
  // Angular's codes arrive as -998002 for NG8002
  const code = item.code < 0 ? `NG${String(-item.code).slice(2)}` : `TS${item.code}`;
  return {
    code,
    message: ts
      .flattenDiagnosticMessageText(item.messageText, '\n')
      .replace(/^(NG|TS)\d{4,5}:\s*/, '')
      .replace(/\s*Find more at \S+$/, '')
      .trim(),
    severity: item.category === ts.DiagnosticCategory.Error ? 'error' : 'warning',
    from,
    to,
    line: source.slice(0, from).split('\n').length,
  };
}
