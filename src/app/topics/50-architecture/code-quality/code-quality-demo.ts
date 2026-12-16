import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { loadQuality } from '../_shared/schematics';
import { QualityViewer } from './quality-viewer';

// MEASURING

/** The error codes TypeScript gave, or "none". */
const codes = (errors: string[]) =>
  errors.length ? errors.map((error) => error.split(':')[0]).join(', ') : 'none';

@Component({
  selector: 'app-code-quality-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, QualityViewer],
  templateUrl: './code-quality-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class CodeQualityDemo {
  /** One TypeScript snippet under the three settings. */
  private async typeCase(id: string): Promise<string> {
    const { typescript } = await loadQuality();
    const result = typescript.snippets[id];
    return `strict false: ${codes(result.strictOff)} · TypeScript defaults: ${codes(result.defaults)} · ng new: ${codes(result.ngNew)}`;
  }

  /** The rules ESLint reported for one snippet. */
  private async lintCase(id: string): Promise<string> {
    const { lint } = await loadQuality();
    return lint.snippets[id].messages
      .map((message) => `${message.line}: ${message.rule} (${message.severity})`)
      .join(' · ');
  }

  protected readonly cases: Case[] = [
    {
      code: "ng new's tsconfig.json: compilerOptions and angularCompilerOptions",
      run: async () => {
        const { typescript } = await loadQuality();
        const flags = Object.entries(typescript.ngNew)
          .filter(([key, value]) => value === true && key.startsWith('no'))
          .map(([key]) => key);
        return `TypeScript ${typescript.version} · "strict" written: ${'strict' in typescript.ngNew} · extra checks: ${flags.join(', ')} · angularCompilerOptions: ${Object.keys(typescript.angularCompilerOptions).join(', ')}`;
      },
    },
    {
      code: 'function total(order) { … } (no type on the parameter)',
      run: () => this.typeCase('implicit-any'),
    },
    {
      code: "let guest: string = null, and const count: number = bowls.get('Naruto')",
      run: async () =>
        `null: ${await this.typeCase('null-to-string')} | Map.get: ${await this.typeCase('map-get')}`,
    },
    {
      code: 'prices.miso on a Record<string, number>; a subclass method without override; an if with no else return',
      run: async () => {
        const { typescript } = await loadQuality();
        return ['index-signature', 'missing-override', 'missing-return']
          .map(
            (id) =>
              `${id}: ${codes(typescript.snippets[id].defaults)} → ${codes(typescript.snippets[id].ngNew)}`,
          )
          .join(' · ');
      },
    },
    {
      code: 'ESLint with this repo’s config: price(order: any) with an unused const',
      run: () => this.lintCase('any-and-unused'),
    },
    {
      code: "ESLint: selector 'ramen-card', standalone: false, @Output() onOrder, an empty ngOnInit()",
      run: () => this.lintCase('component-rules'),
    },
    {
      code: 'ESLint on a template: <img> with no alt, <div (click)>',
      run: () => this.lintCase('template-a11y'),
    },
    {
      code: "Prettier with this repo's .prettierrc, on a one-line object and a one-line @for",
      run: async () => {
        const { format } = await loadQuality();
        const lines = (id: string) => format.snippets[id].output.trimEnd().split('\n').length;
        return `Prettier ${format.version} · object: 1 line → ${lines('ts')}, quotes ${format.snippets['ts'].output.includes("'Naruto'") ? 'single' : 'double'} · template: 1 line → ${lines('html')} · a second run changes nothing: ${format.snippets['ts'].stable && format.snippets['html'].stable}`;
      },
    },
  ];
}
