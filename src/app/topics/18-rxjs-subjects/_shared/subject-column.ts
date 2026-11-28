import { Component, input, output } from '@angular/core';
import { LabSubject, SUBSCRIBERS, Who } from './lab-subject';

/** One subject: its subscribers A, B and C, and what each one received. */
@Component({
  selector: 'app-subject-column',
  template: `
    @let subject = lab();
    @if (showTitle()) {
      <p class="title mono">{{ subject.label }}</p>
    }
    <ul class="rows" [attr.aria-label]="subject.label + ' subscribers'">
      @for (who of subscribers; track who) {
        @let got = subject.received()[who];
        <li class="row" [attr.data-who]="who">
          @if (buttons()) {
            <button type="button" class="mono who-button" (click)="subscriberClick.emit(who)">
              {{ subject.listening()[who] ? 'unsubscribe' : 'subscribe' }} {{ who }}
            </button>
          } @else {
            <span class="who mono">{{ who }}</span>
          }
          <span class="got">
            @if (got) {
              @for (item of got; track $index) {
                <span class="item mono" [attr.data-kind]="item.kind">{{
                  item.kind === 'error'
                    ? '✗ ' + item.text
                    : item.kind === 'complete'
                      ? '✓'
                      : item.text
                }}</span>
              } @empty {
                <span class="muted waiting">subscribed, nothing yet</span>
              }
            } @else {
              <span class="muted waiting">not subscribed</span>
            }
          </span>
        </li>
      }
    </ul>
    <p class="status mono">
      <span
        >observed: <strong class="observed">{{ subject.observed() }}</strong></span
      >
      @if (subject.value() !== null) {
        <span
          >.value: <strong class="value">{{ subject.value() }}</strong></span
        >
      }
    </p>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--space-2);
      align-content: start;
      min-width: 0;
    }

    .title {
      margin: 0;
      color: var(--text);
      font-size: var(--fs-sm);
      font-weight: 600;
    }

    .rows {
      display: grid;
      gap: var(--space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .row {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: var(--space-2);
      align-items: center;
      min-height: 2rem;
    }

    .who-button {
      min-width: 8.5rem;
      font-size: var(--fs-xs);
    }

    .who {
      width: 1.25rem;
      color: var(--text-muted);
      font-weight: 600;
    }

    .got {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
      font-size: var(--fs-sm);
    }

    .item {
      min-width: 1.75rem;
      padding: 1px var(--space-2);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--bg);
      text-align: center;

      &[data-kind='complete'] {
        border-color: var(--accent);
        color: var(--accent);
      }

      &[data-kind='error'] {
        border-color: var(--danger);
        color: var(--danger);
      }

      &[data-kind='note'] {
        border-style: dashed;
        color: var(--text-faint);
      }
    }

    .waiting {
      font-size: var(--fs-xs);
    }

    .status {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1) var(--space-4);
      margin: 0;
      color: var(--text-muted);
      font-size: var(--fs-xs);
    }
  `,
})
export class SubjectColumn {
  readonly lab = input.required<LabSubject>();
  /** Per-subscriber subscribe buttons. The lab uses shared buttons instead. */
  readonly buttons = input(true);
  readonly showTitle = input(false);
  readonly subscriberClick = output<Who>();

  protected readonly subscribers = SUBSCRIBERS;
}
