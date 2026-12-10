import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';

interface Step {
  state: string;
  at: number;
}

/**
 * Wraps a `@defer` block and writes down every state it shows (the elements with `data-state`),
 * timed from the moment the reader triggers it (a click, key or hover inside), or from the first change.
 */
@Component({
  selector: 'app-state-timeline',
  host: {
    '(click)': 'start()',
    '(keydown)': 'start()',
    '(mouseenter)': 'start()',
    '(focusin)': 'start()',
  },
  template: `
    <ng-content />
    <p class="timeline mono" data-testid="timeline">
      @for (step of steps(); track $index; let first = $first) {
        @if (!first) {
          →
        }
        {{ step.state }}
        @if (step.at >= 0) {
          <span class="muted">{{ step.at }} ms</span>
        }
      }
    </p>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--space-2);
    }
    .timeline {
      margin: 0;
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;
    }
  `,
})
export class StateTimeline {
  protected readonly steps = signal<Step[]>([]);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private zero: number | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.steps.set([{ state: this.read(), at: -1 }]);
      const changes = new MutationObserver(() => this.record());
      changes.observe(this.host, { childList: true, subtree: true });
      destroyRef.onDestroy(() => changes.disconnect());
    });
  }

  /** The reader's first click, key or hover: time zero. */
  protected start(): void {
    this.zero ??= performance.now();
  }

  private read(): string {
    const shown = this.host.querySelectorAll('[data-state]');
    return [...shown].map((el) => el.getAttribute('data-state')).join(' + ') || 'nothing';
  }

  private record(): void {
    const state = this.read();
    if (this.steps().at(-1)?.state === state) return;
    this.zero ??= performance.now();
    const at = Math.round(performance.now() - this.zero);
    this.steps.update((steps) => [...steps, { state, at }]);
  }
}
