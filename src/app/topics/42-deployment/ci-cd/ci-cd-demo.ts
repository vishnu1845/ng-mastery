import { afterNextRender, Component, computed, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';

const CI_FILE = '/code/.github/workflows/ci.yml';

/** One step of the workflow: a shell command (`run:`) or a ready-made action (`uses:`). */
interface Step {
  kind: 'run' | 'uses';
  text: string;
}

const text = async (url: string) => (await fetch(url, { cache: 'no-store' })).text();

/** The steps of a GitHub Actions workflow, in order (enough YAML for this file). */
function steps(yaml: string): Step[] {
  return [...yaml.matchAll(/^\s*-?\s*(run|uses):\s*(.+)$/gm)]
    .filter((match) => !/^\s*#/.test(match[0]))
    .map((match) => ({ kind: match[1] as Step['kind'], text: match[2].trim() }));
}

/** CI/CD: every push runs the same checks on a clean machine before anything ships. */
@Component({
  imports: [CaseList],
  selector: 'app-ci-cd-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './ci-cd-demo.html',
})
export default class CiCdDemo {
  protected readonly pipeline = signal<string[]>([]);
  protected readonly failing = signal<number | null>(null);
  protected readonly results = computed(() =>
    this.pipeline().map((command, index) => {
      const failing = this.failing();
      const status =
        failing === null || index < failing ? 'passed' : index === failing ? 'failed' : 'skipped';
      return { command, status };
    }),
  );
  protected readonly shipped = computed(() => this.failing() === null);

  constructor() {
    afterNextRender(async () => {
      const commands = steps(await text(CI_FILE)).filter((step) => step.kind === 'run');
      this.pipeline.set(commands.map((step) => step.text));
    });
  }

  protected readonly cases: Case[] = [
    {
      code: `fetch('${CI_FILE}'): when does it run?`,
      run: async () => {
        const yaml = await text(CI_FILE);
        const push = /push:\s*\n\s*branches:\s*\[([^\]]+)\]/.exec(yaml)?.[1];
        const pr = /^\s*pull_request:/m.test(yaml);
        return `on push to: ${push} · on every pull request: ${pr} · runs on: ${/runs-on:\s*(\S+)/.exec(yaml)?.[1]}`;
      },
    },
    {
      code: 'Its shell commands, in order',
      run: async () =>
        steps(await text(CI_FILE))
          .filter((step) => step.kind === 'run')
          .map((step) => step.text)
          .join(' → '),
    },
    {
      code: 'Its ready-made actions (uses:)',
      run: async () =>
        steps(await text(CI_FILE))
          .filter((step) => step.kind === 'uses')
          .map((step) => step.text)
          .join(' · '),
    },
    {
      code: "fetch('/code/.nvmrc') · the workflow's node-version-file",
      run: async () => {
        const version = (await text('/code/.nvmrc')).trim();
        const file = /node-version-file:\s*(\S+)/.exec(await text(CI_FILE))?.[1];
        return `Node ${version} · read from ${file}: CI and every laptop use the same version`;
      },
    },
    {
      code: "fetch('/code/package.json'): what the npm scripts really run",
      run: async () => {
        const { scripts } = JSON.parse(await text('/code/package.json'));
        return ['build', 'lint', 'test:ci'].map((name) => `${name}: ${scripts[name]}`).join(' · ');
      },
    },
  ];
}
