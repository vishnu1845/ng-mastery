import { Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { buildName, downloadedFiles, formatSize } from '../_shared/build-files';
import { GREETING_TEMPLATE, GreetingCard } from './greeting-card';
import { Compiled, compilerLoaded, compileTemplate } from './jit-compile';

const TYPO = '<p>Hello, {{ nmae() }}!</p>';
const BROKEN = '<p>Hello, {{ name() }}!</div>';

/** The parts of a component definition the AOT compiler wrote. */
interface ComponentDef {
  selectors: string[][];
  decls: number;
  vars: number;
  template: unknown;
}

const greetingDef = () => (GreetingCard as unknown as { ɵcmp: ComponentDef }).ɵcmp;

/** Compiles a template and says what downloading the compiler cost (only the first time). */
async function compileAndCount(template: string): Promise<Compiled & { download: string }> {
  const before = new Set(downloadedFiles().map((file) => file.url));
  const compiled = await compileTemplate(template);
  const added = downloadedFiles().filter((file) => !before.has(file.url));
  const bytes = added.reduce((sum, file) => sum + file.bytes, 0);
  const download = added.length
    ? `downloaded ${added.length} ${added.length === 1 ? 'file' : 'files'}, ${formatSize(bytes)}`
    : 'already loaded';
  return { ...compiled, download };
}

/** The compiler's first sentence: the rest is a link and the position in the template. */
const firstSentence = (error: unknown) =>
  String(error instanceof Error ? error.message : error).split(' It may happen')[0];

/** The Ivy instructions a piece of generated code calls, without repeats. */
const instructions = (code: string) => [...new Set(code.match(/ɵɵ[A-Za-z0-9]+/g) ?? [])];

/** AOT compiles templates during ng build; JIT compiles them in the browser, at runtime. */
@Component({
  imports: [CaseList, GreetingCard],
  selector: 'app-aot-vs-jit-demo',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss', '../_shared/build-lesson.scss'],
  templateUrl: './aot-vs-jit-demo.html',
})
export default class AotVsJitDemo {
  protected readonly build = buildName();
  protected readonly loadedAtStart = compilerLoaded();
  protected readonly aot = greetingDef();

  protected readonly template = signal(GREETING_TEMPLATE);
  protected readonly status = signal('The compiler is not loaded yet.');
  protected readonly code = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  protected async compile(): Promise<void> {
    this.status.set('Loading the compiler…');
    try {
      const { code, decls, vars, ms, download } = await compileAndCount(this.template());
      this.code.set(code);
      this.error.set(null);
      this.status.set(
        `Compiler: ${download} · compiled in ${ms.toFixed(1)} ms · decls: ${decls} · vars: ${vars}`,
      );
    } catch (error) {
      this.code.set(null);
      this.error.set(error instanceof Error ? error.message : String(error));
      this.status.set('The compiler refused the template.');
    }
  }

  protected readonly cases: Case[] = [
    {
      code: 'GreetingCard.ɵcmp: what the AOT compiler wrote at build time',
      run: () => {
        const def = greetingDef();
        return `selector: ${def.selectors[0][0]} · template: ${typeof def.template} · decls: ${def.decls} · vars: ${def.vars}`;
      },
    },
    {
      code: 'Was @angular/compiler in the page when this lesson opened?',
      run: () => `${this.build} build: ${this.loadedAtStart}`,
    },
    {
      code: "await import('@angular/compiler'): what JIT costs the browser",
      run: async () => {
        const { download } = await compileAndCount('<p></p>');
        return `${this.build} build: ${download} · compiler loaded: ${compilerLoaded()}`;
      },
    },
    {
      code: "JIT: compile GreetingCard's own template in the browser",
      run: async () => {
        const { code, decls, vars } = await compileAndCount(GREETING_TEMPLATE);
        const aot = greetingDef();
        return `decls: ${decls} · vars: ${vars} · same as the AOT definition: ${decls === aot.decls && vars === aot.vars} · calls ${instructions(code).join(', ')}`;
      },
    },
    {
      code: `JIT: a typo, ${TYPO}`,
      run: async () => {
        const { code } = await compileAndCount(TYPO);
        return `no error · the code reads ${/ctx\.nmae\(\)/.test(code) ? 'ctx.nmae()' : '?'}, which fails only when it runs`;
      },
    },
    {
      code: `JIT: a broken template, ${BROKEN}`,
      run: async () => {
        try {
          await compileAndCount(BROKEN);
          return 'no error';
        } catch (error) {
          return `threw: ${firstSentence(error)}`;
        }
      },
    },
  ];
}
