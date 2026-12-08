import { Component, EnvironmentInjector, inject, input, isDevMode, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { ReproResult, runRepro } from '@errors/repros/repro';

type Side = 'broken' | 'fixed';

interface Run {
  side: Side;
  result: ReproResult;
}

/**
 * Runs the broken or the fixed code of a runtime error, right here in this page's own build,
 * and shows what Angular threw or printed.
 */
@Component({
  imports: [NgIcon],
  selector: 'app-error-runner',
  styleUrl: './error-runner.scss',
  templateUrl: './error-runner.html',
})
export class ErrorRunner {
  readonly code = input.required<string>();
  /** Which case of the error, when it has several. */
  readonly index = input.required<number>();
  readonly devOnly = input(false);
  /** A development-only check whose bug still crashes production, with a plain JavaScript error. */
  readonly crashesInProduction = input(false);

  private readonly env = inject(EnvironmentInjector);

  protected readonly devMode = isDevMode();
  protected readonly running = signal(false);
  protected readonly run = signal<Run | null>(null);

  protected async start(side: Side): Promise<void> {
    this.running.set(true);
    const { REPROS } = await import('@errors/repros');
    const pairs = (await REPROS[this.code()]()).default;
    const result = await runRepro(pairs[this.index()][side], this.env);
    this.run.set({ side, result });
    this.running.set(false);
  }

  /** Everything Angular reported, in order. */
  protected lines(result: ReproResult): { label: string; text: string }[] {
    return [
      ...(result.thrown ? [{ label: 'Threw', text: result.thrown }] : []),
      ...result.logged.map((text) => ({ label: 'Console', text })),
    ];
  }

  /** In production, Angular throws the bare code: "NG0201" and nothing else. */
  protected isBareCode(text: string): boolean {
    return /^(ERROR )?NG\d{4,5}$/.test(text.trim());
  }

  /** A few production errors keep a short detail after the code: "NG04002: 'shop'". */
  protected isShortForm(text: string): boolean {
    return !this.devMode && /^(ERROR )?NG\d{4,5}: /.test(text.trim());
  }
}
