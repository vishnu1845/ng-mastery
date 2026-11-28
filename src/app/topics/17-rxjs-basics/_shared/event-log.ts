import { Component, input, signal } from '@angular/core';
import { Observer } from 'rxjs';

export type LogKind = 'next' | 'error' | 'complete' | 'note';

export interface LogLine {
  kind: LogKind;
  text: string;
  /** Milliseconds since the log was reset. */
  at: number;
}

/**
 * DEMO ONLY: records what an Observable did, with the time of each line.
 * `observer()` returns a ready observer that writes next / error / complete lines.
 */
export class EventRecorder {
  readonly lines = signal<LogLine[]>([]);
  private started = performance.now();

  reset(): void {
    this.started = performance.now();
    this.lines.set([]);
  }

  add(kind: LogKind, text: string): void {
    const at = Math.round(performance.now() - this.started);
    this.lines.update((lines) => [...lines, { kind, text, at }]);
  }

  note(text: string): void {
    this.add('note', text);
  }

  observer<T>(prefix = ''): Observer<T> {
    return {
      next: (value) => this.add('next', `${prefix}next(${JSON.stringify(value)})`),
      error: (error: Error) => this.add('error', `${prefix}error: ${error.message}`),
      complete: () => this.add('complete', `${prefix}complete`),
    };
  }
}

/** Shows an EventRecorder's lines: next in green, error in red, complete in blue. */
@Component({
  selector: 'app-event-log',
  template: `
    @if (lines().length) {
      <ol class="log mono" [attr.aria-label]="label()">
        @for (line of lines(); track $index) {
          <li [attr.data-kind]="line.kind">
            @if (showTime()) {
              <span class="at">{{ line.at }} ms</span>
            }
            <span class="text">{{ line.text }}</span>
          </li>
        }
      </ol>
    } @else {
      <p class="muted empty">{{ empty() }}</p>
    }
  `,
  styles: `
    .log {
      display: grid;
      gap: 2px;
      margin: 0;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg);
      font-size: var(--fs-xs);
      list-style: none;
    }

    li {
      display: grid;
      grid-template-columns: 4.5rem minmax(0, 1fr);
      gap: var(--space-2);
      color: var(--text-muted);

      &:not(:has(.at)) {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    .at {
      color: var(--text-faint);
      text-align: right;
    }

    .text {
      overflow-wrap: anywhere;
    }

    [data-kind='next'] .text {
      color: var(--success);
    }

    [data-kind='error'] .text {
      color: var(--danger);
    }

    [data-kind='complete'] .text {
      color: var(--accent);
    }

    .empty {
      margin: 0;
      font-size: var(--fs-sm);
    }
  `,
})
export class EventLog {
  readonly lines = input.required<LogLine[]>();
  readonly label = input('What happened, in order');
  readonly empty = input('Nothing yet.');
  readonly showTime = input(true);
}
