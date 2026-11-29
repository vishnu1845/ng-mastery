import { Component, input, signal } from '@angular/core';

/** One line of code to run. `run` returns what happened (now or later), or throws. */
export interface Case {
  code: string;
  run: () => string | Promise<string>;
}

interface Result {
  ok: boolean;
  text: string;
}

/** A list of buttons: each runs its line on a fresh subject and shows the result under it. */
@Component({
  selector: 'app-case-list',
  template: `
    <ul class="cases">
      @for (item of cases(); track item.code; let index = $index) {
        <li class="case">
          <button type="button" class="mono run" (click)="run(index)">{{ item.code }}</button>
          @if (results()[index]; as result) {
            @if (result === 'waiting') {
              <span class="mono muted result-waiting">waiting…</span>
            } @else {
              <span class="mono result" [class.is-error]="!result.ok" role="status">
                {{ result.ok ? '→ ' : '✗ ' }}{{ result.text }}
              </span>
            }
          }
        </li>
      }
    </ul>
  `,
  styles: `
    .cases {
      display: grid;
      gap: var(--space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .case {
      display: grid;
      gap: var(--space-1);
      justify-items: start;
    }

    .run {
      max-width: 100%;
      font-size: var(--fs-xs);
      text-align: left;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .result-waiting {
      font-size: var(--fs-xs);
    }

    .result {
      color: var(--success);
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;

      &.is-error {
        color: var(--danger);
      }
    }
  `,
})
export class CaseList {
  readonly cases = input.required<Case[]>();
  protected readonly results = signal<Record<number, Result | 'waiting'>>({});

  protected async run(index: number): Promise<void> {
    this.results.update((results) => ({ ...results, [index]: 'waiting' }));
    let result: Result;
    try {
      result = { ok: true, text: await this.cases()[index].run() };
    } catch (error) {
      result = { ok: false, text: `throws ${(error as Error).name}: ${(error as Error).message}` };
    }
    this.results.update((results) => ({ ...results, [index]: result }));
  }
}
