import { booleanAttribute, ChangeDetectionStrategy, Component, input, model } from '@angular/core';

/**
 * A reusable panel. Its public API: inputs (tone, collapsible), a two-way `open` model,
 * three content slots, and one CSS variable (--panel-accent). Nothing about ramen in here.
 */
@Component({
  selector: 'app-ui-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "'tone-' + tone()",
    '[class.closed]': '!open()',
  },
  template: `
    <header>
      <ng-content select="[panel-title]" />
      @if (collapsible()) {
        <button
          type="button"
          class="toggle"
          [attr.aria-expanded]="open()"
          (click)="open.set(!open())"
        >
          {{ open() ? 'Hide' : 'Show' }}
        </button>
      }
    </header>
    @if (open()) {
      <div class="body"><ng-content /></div>
    }
    <footer>
      <ng-content select="[panel-actions]">No actions</ng-content>
    </footer>
  `,
  styles: `
    :host {
      display: block;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--border);
      border-left: 4px solid var(--panel-accent, var(--accent));
      border-radius: var(--radius-sm);
    }

    :host(.tone-warn) {
      --panel-accent: #f59e0b;
    }

    header,
    footer {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      align-items: center;
      justify-content: space-between;
    }

    footer {
      margin-top: var(--space-2);
      color: var(--text-muted);
      font-size: var(--fs-sm);
    }
  `,
})
export class UiPanel {
  readonly tone = input<'info' | 'warn'>('info');
  /** `<app-ui-panel collapsible>` works: the attribute alone means true. */
  readonly collapsible = input(false, { transform: booleanAttribute });
  readonly open = model(true);
}
