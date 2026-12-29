import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  resource,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { CodeEditor } from '../editor/code-editor';
import { PracticeEngine } from '../engine/practice-engine';
import { PracticeRun } from '../engine/practice-run';
import { SignalsView } from '../signals-view/signals-view';

type Tab = 'preview' | 'console';

/**
 * The editor, the Run button and what comes out: the running app, the compiler's errors and the
 * console. The state lives in PracticeRun, which the page around it provides.
 */
@Component({
  imports: [CodeEditor, NgIcon, RouterLink, SignalsView],
  selector: 'app-workbench',
  styleUrl: './workbench.scss',
  templateUrl: './workbench.html',
})
export class Workbench {
  protected readonly state = inject(PracticeRun);
  protected readonly engine = inject(PracticeEngine);

  readonly label = input.required<string>();
  /** Run as soon as it is on the page, for "Run it and see". */
  readonly runAtOnce = input(false);
  readonly resetRequested = output<void>();
  /** After every run, with the result. */
  readonly ran = output<void>();

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly editor = viewChild(CodeEditor);

  protected readonly tab = linkedSignal<Tab>(() => (this.state.isScript() ? 'console' : 'preview'));
  protected readonly signalsOpen = signal(false);
  protected readonly loadingCompiler = computed(
    () => this.state.running() && this.engine.state() === 'loading',
  );
  protected readonly codeLines = computed(() => this.state.code().split('\n').length);

  constructor() {
    // Opening the page means the reader is about to code: fetch the compiler while they read
    afterNextRender(() => {
      if (this.runAtOnce()) return void this.run();
      const { connection } = navigator as { connection?: { saveData?: boolean } };
      if (!connection?.saveData) void this.engine.start().catch(() => undefined);
    });
  }

  protected async run(): Promise<void> {
    this.tab.set(this.state.isScript() ? 'console' : 'preview');
    await this.state.run(this.stage().nativeElement);
    this.ran.emit();
  }

  protected goTo(position: number): void {
    this.editor()?.goTo(position);
  }

  /** The codes with a page in the error index (a big file, so only loaded with the first error). */
  private readonly errorCodes = resource({
    params: () => (this.state.problems().length ? true : undefined),
    loader: () =>
      import('@errors/angular-errors').then(
        ({ ANGULAR_ERRORS }) => new Set(ANGULAR_ERRORS.map(({ code }) => code)),
      ),
  });

  protected errorPage(code: string): string | null {
    return this.errorCodes.value()?.has(code) ? `/errors/${code.toLowerCase()}` : null;
  }
}
