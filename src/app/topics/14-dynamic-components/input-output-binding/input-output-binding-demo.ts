import {
  afterNextRender,
  Component,
  ComponentRef,
  ElementRef,
  inject,
  Injector,
  inputBinding,
  isDevMode,
  outputBinding,
  signal,
  twoWayBinding,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { RatingWidget } from './rating-widget';

interface Check {
  call: string;
  result: string;
  ok: boolean;
}

/** One widget wired with bindings (v20+), one driven with setInput, and the traps of each. */
@Component({
  selector: 'app-input-output-binding-demo',
  styleUrl: './input-output-binding-demo.scss',
  templateUrl: './input-output-binding-demo.html',
  // The server rendered no view container at #slot, so inserting components there after
  // hydration fails. This demo renders fresh in the browser instead.
  host: { ngSkipHydration: 'true' },
})
export default class InputOutputBindingDemo {
  private readonly injector = inject(Injector);
  private readonly boundSlot = viewChild.required('bound', { read: ViewContainerRef });
  private readonly manualSlot = viewChild.required('manual', { read: ViewContainerRef });
  private readonly manualBox = viewChild.required<ElementRef<HTMLElement>>('manualBox');

  // THE PARENT'S STATE, wired into the bound widget
  protected readonly label = signal('Rate Demon Slayer');
  protected readonly stars = signal(3);
  protected readonly submitted = signal<number[]>([]);

  private bound?: ComponentRef<RatingWidget>;
  private manual?: ComponentRef<RatingWidget>;
  protected readonly checks = signal<Check[]>([]);

  constructor() {
    afterNextRender(() => this.create());
  }

  private create(): void {
    // NEW (v20+): bindings follow signals by themselves, for as long as the component lives
    this.bound = this.boundSlot().createComponent(RatingWidget, {
      bindings: [
        inputBinding('label', this.label),
        twoWayBinding('value', this.stars),
        outputBinding<number>('submitted', (value) =>
          this.submitted.update((list) => [...list, value]),
        ),
      ],
    });

    // OLD: setInput, called again for every change
    this.manual = this.manualSlot().createComponent(RatingWidget);
    this.manual.setInput('label', 'Rate Jujutsu Kaisen');
  }

  protected runChecks(): void {
    const bound = this.bound!;
    const manual = this.manual!;

    // 1. Assign the decorator input directly, then read the screen after the next render.
    //    First and alone: any setInput call below would mark the widget for checking too
    manual.instance.note = 'assigned directly';
    this.afterRender(() => {
      const assigned = this.noteOnScreen();

      // 2. The calls that go wrong
      const results: Check[] = [
        check("bound.setInput('label', …)", 'throws NG0317', () =>
          bound.setInput('label', 'Changed'),
        ),
        check("manual.setInput('title', …)", 'logs NG0303', () => manual.setInput('title', 'x')),
      ];

      // 3. The same decorator input, with setInput
      manual.setInput('note', 'set with setInput');
      this.afterRender(() =>
        this.checks.set([
          { call: "manual.instance.note = '…'", result: `screen shows "${assigned}"`, ok: false },
          ...results,
          {
            call: "manual.setInput('note', …)",
            result: `screen shows "${this.noteOnScreen()}"`,
            ok: true,
          },
        ]),
      );
    });
  }

  private afterRender(run: () => void): void {
    afterNextRender(run, { injector: this.injector });
  }

  private noteOnScreen(): string {
    return (
      this.manualBox().nativeElement.querySelector('.note')?.textContent?.replace('note: ', '') ??
      ''
    );
  }
}

/** DEMO ONLY: what a call threw, or what Angular logged to the console instead. */
function check(call: string, inDevMode: string, run: () => unknown): Check {
  const logged: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => logged.push(String(args[0]));
  try {
    run();
    const code = logged.join(' ').match(/NG0\d+/)?.[0];
    if (code) return { call, result: `no throw, ${code} in the console`, ok: false };
    // These checks exist only in development builds, and this site is a production build
    if (!isDevMode())
      return {
        call,
        result: `silent here (production build). In dev mode it ${inDevMode}`,
        ok: false,
      };
    return { call, result: 'works', ok: true };
  } catch (error) {
    return {
      call,
      result: `throws ${String((error as Error).message).match(/NG0\d+/)?.[0]}`,
      ok: false,
    };
  } finally {
    console.error = original;
  }
}
