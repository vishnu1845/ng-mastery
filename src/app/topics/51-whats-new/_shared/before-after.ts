import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';

/** One file a migration changed: its text before and after. */
export interface Change {
  id: string;
  /** The button text, usually the command. */
  label: string;
  file: string;
  before: string;
  after: string;
}

interface Line {
  text: string;
  /** Changed lines are marked: removed in "before", added in "after". */
  changed: boolean;
}

/** Marks the lines of `code` that the other side does not have. */
function lines(code: string, other: string): Line[] {
  const kept = new Set(other.split('\n').map((line) => line.trim()));
  return code
    .split('\n')
    .map((text) => ({ text, changed: text.trim() !== '' && !kept.has(text.trim()) }));
}

/** Pick a migration, read the file before and after it, with the changed lines marked. */
@Component({
  selector: 'app-before-after',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (changes().length > 1) {
      <div class="buttons" role="group" aria-label="Migration">
        @for (change of changes(); track change.id) {
          <button
            type="button"
            [attr.aria-pressed]="shown()?.id === change.id"
            (click)="picked.set(change.id)"
          >
            {{ change.label }}
          </button>
        }
      </div>
    }
    @if (shown(); as change) {
      <p class="file">
        <code>{{ change.file }}</code>
        @if (change.before === change.after) {
          <span class="same">· no change</span>
        }
      </p>
      <div class="sides">
        <div>
          <h4>Before</h4>
          <pre
            class="code"
            data-testid="before"
          ><code>@for (line of beforeLines(); track $index) {<span [class.removed]="line.changed">{{ line.text }}</span>
}</code></pre>
        </div>
        <div>
          <h4>After</h4>
          <pre
            class="code"
            data-testid="after"
          ><code>@for (line of afterLines(); track $index) {<span [class.added]="line.changed">{{ line.text }}</span>
}</code></pre>
        </div>
      </div>
    }
  `,
  styles: `
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
    }

    /* long commands wrap on a phone */
    .buttons button {
      max-width: 100%;
      overflow-wrap: anywhere;
      text-align: start;
    }

    button[aria-pressed='true'] {
      border-color: var(--accent);
    }

    .file {
      margin: var(--space-2) 0;
      font-size: var(--fs-sm);
      overflow-wrap: anywhere;
    }

    .same {
      color: var(--text-muted);
    }

    .sides {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
      gap: var(--space-2);
    }

    .sides > div {
      min-width: 0;
    }

    h4 {
      margin: 0 0 var(--space-1);
      font-size: var(--fs-sm);
    }

    .code {
      margin: 0;
      overflow-x: auto;
      padding: var(--space-2);
      border-radius: var(--radius-sm);
      background: var(--raised);
      font-size: var(--fs-xs);
    }

    .removed {
      background: color-mix(in oklab, var(--danger) 22%, transparent);
    }

    .added {
      background: color-mix(in oklab, var(--success) 22%, transparent);
    }
  `,
})
export class BeforeAfter {
  readonly changes = input.required<Change[]>();

  protected readonly picked = linkedSignal(() => this.changes()[0]?.id);
  protected readonly shown = computed(() =>
    this.changes().find((change) => change.id === this.picked()),
  );
  protected readonly beforeLines = computed(() => {
    const change = this.shown();
    return change ? lines(change.before, change.after) : [];
  });
  protected readonly afterLines = computed(() => {
    const change = this.shown();
    return change ? lines(change.after, change.before) : [];
  });
}
