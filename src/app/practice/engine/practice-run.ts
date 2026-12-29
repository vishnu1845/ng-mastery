import { computed, inject, Injectable, signal } from '@angular/core';
import type { LogLevel } from '../_lab/frame-api';
import type { Problem } from '../_lab/lab-messages';
import type { ChallengeChecks } from '../challenge.model';
import { LabFrame } from './lab-frame';
import { PracticeEngine } from './practice-engine';
import { type CheckResult, runChecks } from './run-checks';

export interface LogLine {
  level: LogLevel;
  text: string;
}

/** Enough to read; a log inside a loop must not fill the page. */
const MAX_LOGS = 200;

/** One open editor: its code, and everything the last run said. Provided by the page. */
@Injectable()
export class PracticeRun {
  private readonly engine = inject(PracticeEngine);
  private preview: LabFrame | undefined;
  /** The window of the running app, for the signals view. */
  readonly app = signal<Window | null>(null);

  readonly code = signal('');
  readonly checks = signal<ChallengeChecks | null>(null);

  readonly running = signal(false);
  /** False until the first run, so the preview can say what to do. */
  readonly hasRun = signal(false);
  readonly problems = signal<Problem[]>([]);
  readonly logs = signal<LogLine[]>([]);
  /** The app stopped with this error, or the compiler could not load. */
  readonly crash = signal('');
  readonly results = signal<(CheckResult | undefined)[]>([]);

  /** Without a component there is nothing to see: the console is the output. */
  readonly isScript = computed(() => !this.code().includes('@Component'));

  readonly errors = computed(() => this.problems().filter((item) => item.severity === 'error'));
  readonly passed = computed(() => this.results().filter((result) => result?.passed).length);
  readonly solved = computed(() => {
    const total = this.checks()?.checks.length ?? 0;
    return total > 0 && this.passed() === total;
  });
  /** The first check that failed: the next thing to work on. */
  readonly nextUp = computed(() => {
    const index = this.results().findIndex((result) => result && !result.passed);
    const check = this.checks()?.checks[index];
    return check ? { name: check.name, message: this.results()[index]?.message ?? '' } : null;
  });

  /** Compiles the code, shows it in `host`, then runs the checks. */
  async run(host: HTMLElement): Promise<void> {
    if (this.running()) return;
    this.running.set(true);
    this.problems.set([]);
    this.logs.set([]);
    this.crash.set('');
    this.results.set([]);
    const source = this.code();

    try {
      const { js, problems } = await this.engine.compile(source);
      this.problems.set(problems);
      if (js === null) return;
      await this.show(js, host);
      const checks = this.checks();
      if (checks && !this.crash()) {
        const manifest = await this.engine.files();
        await runChecks(js, source, checks, manifest, (index, result) =>
          this.results.update((all) => {
            const next = [...all];
            next[index] = result;
            return next;
          }),
        );
      }
    } catch (error) {
      this.crash.set((error as Error).message);
    } finally {
      this.hasRun.set(true);
      this.running.set(false);
    }
  }

  /** Starts the reader's app in the visible preview. */
  private async show(js: string, host: HTMLElement): Promise<void> {
    this.app.set(null);
    this.preview?.remove();
    this.preview = await LabFrame.create(host, {
      manifest: await this.engine.files(),
      title: 'Preview of your app',
      api: this.checks()?.api,
      onLog: (level, text) =>
        this.logs.update((lines) =>
          lines.length < MAX_LOGS ? [...lines, { level, text }] : lines,
        ),
    });
    try {
      await this.preview.load(js);
      await this.preview.mount(this.checks()?.checks[0]?.startUrl);
      if (!this.isScript()) this.app.set(this.preview.window);
    } catch (error) {
      this.crash.set((error as Error).message.split('\n')[0]);
    }
  }
}
