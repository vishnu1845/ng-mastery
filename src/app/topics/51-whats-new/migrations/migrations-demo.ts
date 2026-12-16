import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { BeforeAfter, Change } from '../_shared/before-after';
import { added, loadWhatsNew, removed, WhatsNewFacts } from '../_shared/whatsnew';

/** The code migrations this lesson runs, in the order a team usually runs them. */
const MIGRATIONS = [
  'control-flow-migration',
  'signal-input-migration',
  'output-migration',
  'signal-queries-migration',
  'inject-migration',
  'service-migration',
  'self-closing-tags-migration',
  'ngclass-to-class-migration',
];

/** What one migration did to the sample component (or, for services, to cart.ts). */
async function changed(name: string): Promise<string> {
  const { generate } = (await loadWhatsNew()).migrations;
  const file = name === 'service-migration' ? 'cart' : 'card';
  const before = generate['before'][file];
  const after = generate[name][file];
  return `+ ${added(before, after).join(' ⏎ ')} · lines removed: ${removed(before, after).length}`;
}

@Component({
  selector: 'app-migrations-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, BeforeAfter],
  templateUrl: './migrations-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class MigrationsDemo {
  private readonly facts = signal<WhatsNewFacts | undefined>(undefined);

  /** One before/after pair per migration. */
  protected readonly changes = computed<Change[]>(() => {
    const generate = this.facts()?.migrations.generate;
    if (!generate) return [];
    return MIGRATIONS.map((name) => {
      const file = name === 'service-migration' ? 'cart' : 'card';
      return {
        id: name,
        label: `ng g @angular/core:${name.replace('-migration', '')}`,
        file: `src/app/${file === 'cart' ? 'cart' : 'order-card'}.ts`,
        before: generate['before'][file],
        after: generate[name][file],
      };
    });
  });

  constructor() {
    afterNextRender(() => void loadWhatsNew().then((facts) => this.facts.set(facts)));
  }

  protected readonly cases: Case[] = [
    {
      code: 'ng generate @angular/core:<name> (the migrations in collection.json)',
      run: async () => {
        const list = (await loadWhatsNew()).migrations.generateList;
        const shown = Object.keys(list).filter((name) => !list[name].hidden);
        return `${shown.length}: ${shown.join(', ')}`;
      },
    },
    ...MIGRATIONS.map((name) => ({
      code: `ng generate @angular/core:${name}`,
      run: () => changed(name),
    })),
  ];
}
