import { Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import {
  buildName,
  excerpt,
  fileText,
  findInScripts,
  FoundCode,
  hashPattern,
} from '../_shared/build-files';
import { PriceTag } from './price-tag';

const SOURCE_URL = '/code/src/app/topics/41-build-compilation/build-pipeline/price-tag.ts';

// The texts the cases look for are glued together at runtime, so this file never contains them
const SELECTOR = ['app', 'price', 'tag'].join('-');
// `selectors: [["app-price-tag"]]` in the component definition, with any quote style
const DEFINITION = new RegExp(`selectors:\\s*\\[\\[["'\`]${SELECTOR}["'\`]\\]\\]`);
// `ɵcmp`, or `\u0275cmp` where the bundler escaped the ɵ
const CMP = /(ɵ|\\u0275)cmp/;
const DECORATOR = ['@Comp', 'onent('].join('');
const COMMENT = ['SECTION', 'PRICE', 'TAG'].join(' ');
const TYPE_ARGUMENT = ['input<', 'number>'].join('');
const UNUSED = ['UNUSED', 'DISCOUNT', '4101'].join('-');
const DEV_MESSAGE = ['Angular is running', 'in development mode.'].join(' ');

/** The compiled PriceTag in the JavaScript this page downloaded. */
async function compiledPriceTag(): Promise<FoundCode | null> {
  return findInScripts(DEFINITION);
}

/** Where the component definition starts: `static ɵcmp = …` (or the define call in a dev build). */
function definitionStart(found: FoundCode): number {
  const before = Math.max(
    found.code.lastIndexOf('ɵcmp', found.index),
    found.code.lastIndexOf('\\u0275cmp', found.index),
  );
  return before >= 0 && found.index - before < 400 ? before : found.index;
}

/** Follows one component, PriceTag, from its source file to the code the browser runs. */
@Component({
  imports: [CaseList, PriceTag],
  selector: 'app-build-pipeline-demo',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss', '../_shared/build-lesson.scss'],
  templateUrl: './build-pipeline-demo.html',
})
export default class BuildPipelineDemo {
  protected readonly customers = ['Naruto', 'Goku', 'Mikasa'];
  protected readonly customer = signal('Naruto');
  protected readonly price = signal(980);
  protected readonly build = buildName();

  protected readonly source = signal<string | null>(null);
  protected readonly compiled = signal<string | null>(null);
  protected readonly compiledFile = signal('');

  protected setPrice(value: string): void {
    this.price.set(Number(value) || 0);
  }

  protected async follow(): Promise<void> {
    this.source.set(await fileText(SOURCE_URL));
    const found = await compiledPriceTag();
    this.compiledFile.set(found ? found.file.name : '(not found)');
    this.compiled.set(
      found ? excerpt(found.code, definitionStart(found), 0, 420).replace(/\\u0275/g, 'ɵ') : null,
    );
  }

  protected readonly cases: Case[] = [
    {
      code: `fetch('${SOURCE_URL}'): the file you write`,
      run: async () => {
        const code = await fileText(SOURCE_URL);
        return `${code.trimEnd().split('\n').length} lines · decorator: ${code.includes(DECORATOR)} · types like ${TYPE_ARGUMENT}: ${code.includes(TYPE_ARGUMENT)} · comments: ${code.includes(COMMENT)}`;
      },
    },
    {
      code: 'Find PriceTag in the JavaScript this page downloaded',
      run: async () => {
        const found = await compiledPriceTag();
        if (!found) return 'not found';
        const near = found.code.slice(definitionStart(found), found.index + 600);
        return `in ${hashPattern(found.file.name)} · decorator: ${found.code.includes(DECORATOR)} · static ɵcmp: ${CMP.test(near)} · template is a function: ${/template:\s*function/.test(near)} · types: ${found.code.includes(TYPE_ARGUMENT)}`;
      },
    },
    {
      code: 'That file: minified?',
      run: async () => {
        const found = await compiledPriceTag();
        if (!found) return 'not found';
        const lines = found.code.trimEnd().split('\n').length;
        return `${this.build} build: ${lines.toLocaleString('en-US')} ${lines === 1 ? 'line' : 'lines'} · comments kept: ${found.code.includes(COMMENT)} · PriceTag.name at runtime: "${PriceTag.name}"`;
      },
    },
    {
      code: 'unusedDiscount(): exported from price-tag.ts, imported nowhere. Is it in the code?',
      run: async () => `${(await findInScripts(UNUSED)) !== null}: tree shaking left it out`,
    },
    {
      code: `Core's dev-mode message "${DEV_MESSAGE}" in the downloaded code · typeof ngDevMode`,
      run: async () => {
        const found = (await findInScripts(DEV_MESSAGE)) !== null;
        const devMode = typeof (globalThis as { ngDevMode?: unknown }).ngDevMode;
        return `${this.build} build: ${found} · ${devMode}`;
      },
    },
    {
      code: "This page's HTML: are the global styles inlined first (critical CSS)?",
      run: async () => {
        const html = await (await fetch(location.pathname, { cache: 'no-store' })).text();
        const lazyLink = /<link[^>]+stylesheet[^>]+media="print"/.test(html);
        const inline = /<style>/.test(html);
        return `${this.build} build: inline <style>: ${inline} · styles file loaded later (media="print"): ${lazyLink}`;
      },
    },
  ];
}
