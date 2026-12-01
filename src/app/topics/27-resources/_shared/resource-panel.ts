import { Component, computed, effect, input, signal, untracked } from '@angular/core';
import { Resource } from '@angular/core';

/** Shows a resource's state, read through snapshot() so an error never throws here. */
@Component({
  selector: 'app-resource-panel',
  template: `
    @let snap = snapshot();
    <dl class="state">
      <div>
        <dt>status()</dt>
        <dd class="mono status" [attr.data-status]="snap.status">{{ snap.status }}</dd>
      </div>
      <div>
        <dt>isLoading()</dt>
        <dd class="mono loading">{{ resource().isLoading() }}</dd>
      </div>
      <div>
        <dt>{{ snap.status === 'error' ? 'error()' : 'value()' }}</dt>
        <dd class="mono value" [class.is-error]="snap.status === 'error'">{{ shown() }}</dd>
      </div>
    </dl>
    <p class="history mono" aria-label="Status changes">{{ history().join(' → ') }}</p>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--space-2);
    }

    .state {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
      gap: var(--space-2);
      margin: 0;

      dt {
        color: var(--text-muted);
        font-size: var(--fs-xs);
      }

      dd {
        margin: 0;
        overflow-wrap: anywhere;
      }
    }

    .status[data-status='resolved'],
    .status[data-status='local'] {
      color: var(--success);
    }

    .status[data-status='error'],
    .is-error {
      color: var(--danger);
    }

    .status[data-status='loading'],
    .status[data-status='reloading'] {
      color: var(--accent);
    }

    .history {
      margin: 0;
      color: var(--text-muted);
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;
    }
  `,
})
export class ResourcePanel {
  readonly resource = input.required<Resource<unknown>>();

  protected readonly snapshot = computed(() => this.resource().snapshot());
  protected readonly shown = computed(() => {
    const snap = this.snapshot();
    if (snap.status === 'error') return snap.error.message;
    return snap.value === undefined ? 'undefined' : JSON.stringify(snap.value);
  });

  // EVERY STATUS IT PASSED THROUGH, in order
  protected readonly history = signal<string[]>([]);

  constructor() {
    effect(() => {
      const status = this.snapshot().status;
      untracked(() =>
        this.history.update((list) => (list.at(-1) === status ? list : [...list, status])),
      );
    });
  }

  clearHistory(): void {
    this.history.set([]);
  }
}
