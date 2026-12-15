import { animate, AnimationEvent, style, transition, trigger } from '@angular/animations';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

/** The old way (deprecated since v20.2): a trigger in TypeScript, bound with [@toast]. */
export const toastTrigger = trigger('toast', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(8px)' }),
    animate('300ms ease-out', style({ opacity: 1, transform: 'none' })),
  ]),
  transition(':leave', [
    animate('250ms ease-in', style({ opacity: 0, transform: 'translateX(24px)' })),
  ]),
]);

@Component({
  selector: 'app-legacy-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [toastTrigger],
  template: `
    <button type="button" (click)="shown.set(!shown())">
      {{ shown() ? 'Hide the toast' : 'Show a toast' }}
    </button>
    @if (shown()) {
      <p class="toast" @toast (@toast.done)="done($event)">Goku ordered a shoyu ramen</p>
    }
    <p class="events">(&#64;toast.done): {{ events().join(' · ') || 'none yet' }}</p>
  `,
  styles: `
    .events {
      margin-top: 8px;
      font-size: 0.85rem;
    }

    .toast {
      margin-top: 8px;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--surface-2);
      border: 1px solid var(--border);
    }
  `,
})
export class LegacyToast {
  readonly shown = signal(false);
  /** The last (@toast.done) events: "void → null, 300 ms". */
  readonly events = signal<string[]>([]);

  done(event: AnimationEvent): void {
    const line = `${event.fromState} → ${event.toState}, ${event.totalTime} ms`;
    this.events.update((events) => [line, ...events].slice(0, 4));
  }
}
