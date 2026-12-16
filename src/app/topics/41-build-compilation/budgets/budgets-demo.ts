import { afterNextRender, Component, computed, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { buildName, formatSize, InitialFile, initialBundle } from '../_shared/build-files';
import { workspace } from '../_shared/workspace';
import { Budget, budgetBytes, checkBudget, describe } from './budget-check';

const total = (files: InitialFile[]) => files.reduce((sum, file) => sum + file.bytes, 0);

/** This site's initial budget, read from angular.json. */
async function siteBudget(): Promise<Budget> {
  const { build } = await workspace();
  const budgets = build.configurations['production']['budgets'] as Budget[];
  return budgets.find((budget) => budget.type === 'initial')!;
}

/** Budgets: limits on bundle sizes that ng build checks after every production build. */
@Component({
  imports: [CaseList],
  selector: 'app-budgets-demo',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss', '../_shared/build-lesson.scss'],
  templateUrl: './budgets-demo.html',
})
export default class BudgetsDemo {
  protected readonly build = buildName();
  protected readonly files = signal<InitialFile[]>([]);
  protected readonly size = computed(() => total(this.files()));

  protected readonly maximumWarning = signal('580kB');
  protected readonly maximumError = signal('1MB');
  protected readonly baseline = signal('');

  protected readonly verdict = computed(() =>
    describe(
      checkBudget(
        {
          type: 'initial',
          maximumWarning: this.maximumWarning() || undefined,
          maximumError: this.maximumError() || undefined,
          baseline: this.baseline() || undefined,
        },
        this.size(),
      ),
    ),
  );

  protected readonly format = formatSize;

  constructor() {
    afterNextRender(async () => this.files.set(await initialBundle()));
  }

  protected readonly cases: Case[] = [
    {
      code: "fetch('/code/angular.json'): the budgets of the production build",
      run: async () => {
        const { build } = await workspace();
        const budgets = build.configurations['production']['budgets'] as Budget[];
        return budgets
          .map((b) => `${b.type}: warning ${b.maximumWarning}, error ${b.maximumError}`)
          .join(' · ');
      },
    },
    {
      code: "This page's initial bundle: main and polyfills, everything they import statically, and the styles",
      run: async () => {
        const files = await initialBundle();
        return `${this.build} build: ${files.length} files · ${formatSize(total(files))}`;
      },
    },
    {
      code: "Check it against the site's initial budget",
      run: async () => {
        const size = total(await initialBundle());
        const budget = await siteBudget();
        const room = budgetBytes(budget.maximumWarning!) - size;
        return `${this.build} build: ${describe(checkBudget(budget, size))} · ${room >= 0 ? `${formatSize(room)} below the warning` : `${formatSize(-room)} over the warning`}`;
      },
    },
    {
      code: "The same size with { maximumWarning: '500kB', maximumError: '520kB' }",
      run: async () => {
        const size = total(await initialBundle());
        return `${this.build} build: ${describe(checkBudget({ type: 'initial', maximumWarning: '500kB', maximumError: '520kB' }, size))}`;
      },
    },
    {
      code: "Units: '550kB', '550KB', '550', '1MB', and '10%' of a '500kB' baseline",
      run: () => {
        const bytes = (value: string, baseline?: string) =>
          budgetBytes(value, baseline).toLocaleString('en-US');
        return `${bytes('550kB')} · ${bytes('550KB')} · ${bytes('550')} · ${bytes('1MB')} · ${bytes('10%', '500kB')} bytes`;
      },
    },
    {
      code: "{ minimumWarning: '600kB' }: a lower limit too",
      run: async () => {
        const size = total(await initialBundle());
        return `${this.build} build: ${describe(checkBudget({ type: 'initial', minimumWarning: '600kB' }, size))}`;
      },
    },
  ];
}
