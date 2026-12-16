import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { BeforeAfter, Change } from '../_shared/before-after';
import { added, Files, loadWhatsNew, WhatsNewFacts } from '../_shared/whatsnew';

/** The three runs of `ng g @angular/core:standalone`, in order. */
const STEPS = [
  { mode: 'convert-to-standalone', label: '1. convert' },
  { mode: 'prune-ng-modules', label: '2. prune' },
  { mode: 'standalone-bootstrap', label: '3. bootstrap' },
] as const;

type Mode = (typeof STEPS)[number]['mode'];

/** The files a step changed: path → [before, after] ('' = the file is gone). */
function diff(before: Files, after: Files): [string, string, string][] {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((path) => before[path] !== after[path])
    .map((path) => [path, before[path] ?? '', after[path] ?? '']);
}

/** The app as it was before a step. */
async function stateBefore(mode: Mode): Promise<Files> {
  const { standalone } = (await loadWhatsNew()).migrations;
  const index = STEPS.findIndex((step) => step.mode === mode);
  return index === 0 ? standalone.before : standalone[STEPS[index - 1].mode];
}

/** "app/menu-list.ts, app/app-module.ts" for one step. */
async function changedFiles(mode: Mode): Promise<string> {
  const { standalone } = (await loadWhatsNew()).migrations;
  const files = diff(await stateBefore(mode), standalone[mode]).map(([path, , after]) =>
    after ? path : `${path} (deleted)`,
  );
  return files.join(', ') || 'none';
}

/** The `imports` line of one file after a step. */
async function importsOf(mode: Mode, path: string): Promise<string> {
  const code = (await loadWhatsNew()).migrations.standalone[mode][path] ?? '';
  return code.match(/imports: \[[^\]]*\]/)?.[0] ?? 'no imports';
}

@Component({
  selector: 'app-standalone-migration-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, BeforeAfter],
  templateUrl: './standalone-migration-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class StandaloneMigrationDemo {
  private readonly facts = signal<WhatsNewFacts | undefined>(undefined);

  /** Every file each step changed, in order. */
  protected readonly changes = computed<Change[]>(() => {
    const standalone = this.facts()?.migrations.standalone;
    if (!standalone) return [];
    let before = standalone.before;
    return STEPS.flatMap(({ mode, label }) => {
      const after = standalone[mode];
      const files = diff(before, after).map(([path, old, now]) => ({
        id: `${mode}:${path}`,
        label: `${label} · ${path.split('/').pop()}`,
        file: now ? `src/${path}` : `src/${path} (deleted)`,
        before: old,
        after: now,
      }));
      before = after;
      return files;
    });
  });

  constructor() {
    afterNextRender(() => void loadWhatsNew().then((facts) => this.facts.set(facts)));
  }

  protected readonly cases: Case[] = [
    {
      code: 'The sample app before: declarations and bootstrap of AppModule',
      run: async () => {
        const code = (await loadWhatsNew()).migrations.standalone.before['app/app-module.ts'];
        return `${code.match(/declarations: \[[^\]]*\]/)![0]} · ${code.match(/bootstrap: \[[^\]]*\]/)![0]} · standalone: false in ${
          Object.entries((await loadWhatsNew()).migrations.standalone.before).filter(([, file]) =>
            file.includes('standalone: false'),
          ).length
        } files`;
      },
    },
    {
      code: 'Step 1: ng g @angular/core:standalone --mode=convert-to-standalone',
      run: async () =>
        `changed: ${await changedFiles('convert-to-standalone')} · MenuList ${await importsOf('convert-to-standalone', 'app/menu-list.ts')} · AppModule ${await importsOf('convert-to-standalone', 'app/app-module.ts')}`,
    },
    {
      code: 'Step 1: is the bootstrapped App converted too?',
      run: async () => {
        const code = (await loadWhatsNew()).migrations.standalone['convert-to-standalone'][
          'app/app.ts'
        ];
        return `app.ts still has standalone: false: ${code.includes('standalone: false')}`;
      },
    },
    {
      code: 'Step 2: --mode=prune-ng-modules',
      run: async () => `changed: ${await changedFiles('prune-ng-modules')}`,
    },
    {
      code: 'Step 3: --mode=standalone-bootstrap',
      run: async () => {
        const { standalone } = (await loadWhatsNew()).migrations;
        const main = standalone['standalone-bootstrap']['main.ts'];
        return `changed: ${await changedFiles('standalone-bootstrap')} · main.ts: ${added(
          standalone['prune-ng-modules']['main.ts'],
          main,
        )
          .filter((line) => !line.startsWith('import'))
          .join(' ')} · App ${await importsOf('standalone-bootstrap', 'app/app.ts')}`;
      },
    },
    {
      code: 'Step 3: the imports at the top of main.ts afterwards',
      run: async () => {
        const main = (await loadWhatsNew()).migrations.standalone['standalone-bootstrap'][
          'main.ts'
        ];
        const imported = [...main.matchAll(/import \{([^}]*)\}/g)].flatMap((match) =>
          match[1].split(',').map((name) => name.trim()),
        );
        const used = (name: string) => main.split(name).length > 2;
        return `${imported.join(', ')} · BrowserModule imported: ${imported.includes('BrowserModule')} · unused: ${imported.filter((name) => !used(name)).join(', ')}`;
      },
    },
    {
      code: 'What the migration printed while it ran (console.error)',
      run: async () => (await loadWhatsNew()).migrations.standalone.warnings.join(' · '),
    },
  ];
}
