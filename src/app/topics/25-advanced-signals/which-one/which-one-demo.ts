import {
  Component,
  computed,
  effect,
  inject,
  Injector,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';

type Tool = 'computed()' | 'effect()' | 'linkedSignal()';

interface Scenario {
  need: string;
  answer: Tool;
  why: string;
}

const SCENARIOS: Scenario[] = [
  {
    need: 'Cart total from items and quantities',
    answer: 'computed()',
    why: 'a value derived from signals, read-only',
  },
  {
    need: 'Save the draft to localStorage on every change',
    answer: 'effect()',
    why: 'a side effect outside Angular, returns nothing',
  },
  {
    need: 'Selected size that resets when the product changes, but the user can pick',
    answer: 'linkedSignal()',
    why: 'derived, but also writable',
  },
  {
    need: 'Show "3 unread" from a list of messages',
    answer: 'computed()',
    why: 'derived, read-only',
  },
  {
    need: 'Send an analytics event when the page changes',
    answer: 'effect()',
    why: 'a side effect',
  },
  {
    need: 'An editable form copy of the user that resets when a new user loads',
    answer: 'linkedSignal()',
    why: 'derived from the loaded user, then edited locally',
  },
];

const pause = () => new Promise((resolve) => setTimeout(resolve, 50));

/** The same derived value two ways, and a quick "which one?" for common needs. */
@Component({
  imports: [CaseList],
  selector: 'app-which-one-demo',
  styleUrl: './which-one-demo.scss',
  templateUrl: './which-one-demo.html',
})
export default class WhichOneDemo {
  private readonly injector = inject(Injector);
  protected readonly scenarios = SCENARIOS;
  protected readonly tools: Tool[] = ['computed()', 'effect()', 'linkedSignal()'];
  protected readonly picks = signal<Record<number, Tool>>({});

  protected pick(index: number, tool: Tool): void {
    this.picks.update((picks) => ({ ...picks, [index]: tool }));
  }

  protected readonly cases: Case[] = [
    {
      code: "fullName = computed(() => `${first()} ${last()}`);\nfirst.set('Itachi'); fullName()",
      run: () => {
        const first = signal('Naruto');
        const last = signal('Uchiha');
        const fullName = computed(() => `${first()} ${last()}`);
        void fullName();
        first.set('Itachi');
        return `"${fullName()}" right away`;
      },
    },
    {
      code: "fullName = signal('');\neffect(() => fullName.set(`${first()} ${last()}`));\nfirst.set('Itachi'); fullName()",
      run: async () => {
        const first = signal('Naruto');
        const last = signal('Uchiha');
        const fullName = signal('');
        runInInjectionContext(this.injector, () =>
          effect(() => fullName.set(`${first()} ${last()}`)),
        );
        await pause();
        first.set('Itachi');
        const atOnce = fullName();
        await pause();
        return `"${atOnce}" right away, "${fullName()}" 50 ms later`;
      },
    },
    {
      code: "// nobody reads it: set first 3 times\nfirst.set('A'); first.set('B'); first.set('C');",
      run: async () => {
        const first = signal('Naruto');
        let computedRuns = 0;
        let effectRuns = 0;
        const fullName = computed(() => {
          computedRuns++;
          return first();
        });
        runInInjectionContext(this.injector, () =>
          effect(() => {
            effectRuns++;
            void first();
          }),
        );
        await pause();
        effectRuns = 0;
        first.set('A');
        first.set('B');
        first.set('C');
        await pause();
        void fullName; // never read
        return `computed ran ${computedRuns} times (lazy), effect ran ${effectRuns} time (once, with "C")`;
      },
    },
  ];
}
