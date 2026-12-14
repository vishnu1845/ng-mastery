// SECTION THE ANGULAR COMPILER, RUN IN THE BROWSER
// The same compiler `ng build` runs (AOT), loaded at runtime (JIT). It turns a template into the
// code Angular's runtime executes. Here we keep that code as text, to read it, instead of running it.

/** True once `@angular/compiler` has run in a page: it registers itself on `window.ng`. */
export function compilerLoaded(win: object = globalThis): boolean {
  const ng = (win as { ng?: { ɵcompilerFacade?: unknown } }).ng;
  return ng?.ɵcompilerFacade !== undefined;
}

/** What the compiler made of one template. */
export interface Compiled {
  /** The generated JavaScript, with Angular's instruction names restored (ɵɵelementStart…). */
  code: string;
  decls: number;
  vars: number;
  /** How long the compiler took, in milliseconds. */
  ms: number;
}

/**
 * Compiles a component template with `@angular/compiler` (downloaded on first use, a big lazy
 * chunk). Throws the compiler's own error when the template is broken.
 */
export async function compileTemplate(template: string): Promise<Compiled> {
  const { CompilerFacadeImpl, JitEvaluator } = await import('@angular/compiler');

  // The compiler hands its output to an evaluator; this one keeps the source text
  let source = '';
  class KeepSource extends JitEvaluator {
    override evaluateCode(_url: string, ctx: { toSource(): string }): Record<string, unknown> {
      source = ctx.toSource();
      return { $def: {} };
    }
  }
  const facade = new CompilerFacadeImpl(new KeepSource());

  // Every runtime function the code needs (ɵɵtext, ɵɵadvance…) resolves to its own name
  const runtime = new Proxy(
    {},
    {
      getOwnPropertyDescriptor: (_target, name) => ({
        value: name,
        configurable: true,
        enumerable: true,
        writable: true,
      }),
      get: (_target, name) => name,
    },
  );

  const url = 'ng:///JitCard/template.html';
  const meta = {
    name: 'JitCard',
    type: class JitCard {},
    typeSourceSpan: facade.createParseSourceSpan('Component', 'JitCard', url),
    selector: 'app-jit-card',
    template,
    legacyOptionalChaining: false,
    host: {},
    propMetadata: {},
    inputs: [],
    outputs: [],
    queries: [],
    viewQueries: [],
    lifecycle: { usesOnChanges: false },
    controlCreate: null,
    usesInheritance: false,
    exportAs: null,
    providers: null,
    isStandalone: true,
    isSignal: false,
    hostDirectives: null,
    preserveWhitespaces: false,
    styles: [],
    animations: undefined,
    declarations: [],
    changeDetection: undefined,
    encapsulation: 2, // ViewEncapsulation.None: keeps the output short
    viewProviders: null,
    hasDirectiveDependencies: false,
  };

  const start = performance.now();
  facade.compileComponent(runtime, url, meta as never);
  const ms = performance.now() - start;

  const code = source
    .replace(/^'use strict';\n/, '')
    .replace(/\nreturn \{\$def: \$def\};$/, '')
    .replace('var $def = ', 'static ɵcmp = ')
    .replace(/jit___([A-Za-z0-9]+)_\d+/g, 'ɵɵ$1')
    .replace(/jit_JitCard_\d+/g, 'JitCard');
  const number = (key: string) => Number(new RegExp(`${key}: (\\d+)`).exec(code)?.[1] ?? NaN);
  return { code, decls: number('decls'), vars: number('vars'), ms };
}
