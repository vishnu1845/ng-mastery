import {
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  inject,
  LOCALE_ID,
  signal,
} from '@angular/core';
import { ɵcomputeMsgId as computeMsgId, ɵparseMessage as parseMessage } from '@angular/localize';
import messages from '../../../../locale/messages.json';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { Broth, RamenMenu } from './ramen-menu';

// PROBES

/** Used only by the "no $localize" case: its messages are built the first time it renders. */
@Component({
  selector: 'app-no-global-probe',
  template: `<p i18n>Hello from a probe</p>`,
})
class NoGlobalProbe {}

// MEASURING

const EXTRACTED: Record<string, string> = messages.translations;

/** A `$localize` tagged string, parsed the way the extractor and the translator see it. */
const parse = (parts: TemplateStringsArray, ...values: unknown[]) => parseMessage(parts, values);

@Component({
  selector: 'app-localize-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, RamenMenu],
  templateUrl: './localize-demo.html',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
})
export default class LocalizeDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly customers = ['Naruto', 'Mikasa', 'Goku'];
  protected readonly name = signal('Naruto');
  protected readonly bowls = signal(1);
  protected readonly broth = signal<Broth>('classic');

  /** Mounts a fresh menu card, sets its inputs, and reads one line of it. */
  private card(read: string, inputs: Record<string, unknown>[]): Promise<string> {
    return measure(RamenMenu, this.env, async ({ ref, host }) => {
      const texts: string[] = [];
      for (const values of inputs) {
        for (const [key, value] of Object.entries(values)) ref.setInput(key, value);
        ref.changeDetectorRef.detectChanges();
        texts.push(host.querySelector(read)!.textContent!.trim());
      }
      return texts.join(' · ');
    });
  }

  protected readonly cases: Case[] = [
    {
      code: '<h4 i18n="…@@menuTitle">Today\'s ramen</h4>: what reaches the DOM',
      run: () =>
        measure(RamenMenu, this.env, ({ host }) => {
          const marked = host.querySelectorAll('[i18n], [i18n-title]').length;
          const h4 = host.querySelector('h4')!;
          return `text: "${h4.textContent}" · elements still carrying an i18n attribute: ${marked}`;
        }),
    },
    {
      code: '{bowls, plural, =0 {…} =1 {…} other {{{ bowls }} bowls}} with 0, 1 and 5',
      run: () => this.card('.bowls', [{ bowls: 0 }, { bowls: 1 }, { bowls: 5 }]),
    },
    {
      code: "{broth, select, mild {…} hot {…} other {…}} with 'mild', 'hot', 'classic'",
      run: () => this.card('.broth', [{ broth: 'mild' }, { broth: 'hot' }, { broth: 'classic' }]),
    },
    {
      code: 'ng extract-i18n --format=json → src/locale/messages.json',
      run: () => {
        const ids = Object.keys(EXTRACTED);
        const custom = ids.filter((id) => !/^\d+$/.test(id));
        return `${ids.length} messages · custom ids: ${custom.join(', ')} · the rest are numbers like ${ids.find((id) => /^\d+$/.test(id))}`;
      },
    },
    {
      code: "computeMsgId('Welcome, {$INTERPOLATION}!', 'greeting')",
      run: () => {
        const id = computeMsgId('Welcome, {$INTERPOLATION}!', 'greeting');
        return `${id} · in messages.json: ${id in EXTRACTED}`;
      },
    },
    {
      code: 'The same text with another description, another meaning, no meaning',
      run: () => {
        const name = 'Naruto';
        const ids = [
          parse`:greeting|Says hello to the customer:Welcome, ${name}:INTERPOLATION:!`.id,
          parse`:greeting|Some other words:Welcome, ${name}:INTERPOLATION:!`.id,
          parse`:farewell|Says hello to the customer:Welcome, ${name}:INTERPOLATION:!`.id,
          parse`Welcome, ${name}:INTERPOLATION:!`.id,
        ];
        return `description changed: ${ids[1] === ids[0] ? 'same id' : 'new id'} · meaning changed: ${ids[2] === ids[0] ? 'same id' : 'new id'} · no meaning: ${ids[3] === ids[0] ? 'same id' : 'new id'}`;
      },
    },
    {
      code: "@@menuTitle, then the text changes to 'Today's specials'",
      run: () => {
        const before = parse`:menu card|The heading of the menu card@@menuTitle:Today's ramen`;
        const after = parse`:menu card|The heading of the menu card@@menuTitle:Today's specials`;
        return `id before: ${before.id} · id after: ${after.id} · an old translation still matches: ${before.id === after.id}`;
      },
    },
    {
      code: 'Messages with spaces around them, as written in the template',
      run: () =>
        `<h4>…</h4> on one line: "${EXTRACTED['menuTitle']}" · <button> on three lines: "${EXTRACTED['8298846739942904274']}"`,
    },
    {
      code: '$localize`:@@hello:Hello ${name}:name:!` in TypeScript',
      run: () => {
        const name = 'Mikasa';
        const parsed = parse`:@@hello:Hello ${name}:name:!`;
        const unnamed = parse`Hello ${name}!`;
        return `"${$localize`:@@hello:Hello ${name}:name:!`}" · message: "${parsed.text}" · without :name: the placeholder is "${unnamed.placeholderNames[0]}"`;
      },
    },
    {
      code: 'inject(LOCALE_ID) with no locale set anywhere',
      run: () => `${this.env.get(LOCALE_ID)} · $localize.locale: ${$localize.locale}`,
    },
    {
      code: 'A template with i18n, rendered without the @angular/localize/init polyfill',
      run: async () => {
        const global = globalThis as { $localize?: unknown };
        const saved = global.$localize;
        delete global.$localize;
        try {
          return await measure(
            NoGlobalProbe,
            this.env,
            ({ host }) => `rendered: ${host.textContent}`,
          );
        } catch (error) {
          return `thrown: ${String(error)}`;
        } finally {
          global.$localize = saved;
        }
      },
    },
  ];
}
