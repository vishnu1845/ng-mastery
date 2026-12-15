import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

/**
 * A toast that slides in and fades out. Angular adds the class, waits for the CSS animation to
 * end, then removes the class (enter) or the element (leave).
 */
@Component({
  selector: 'app-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="shown.set(!shown())">
      {{ shown() ? 'Hide the toast' : 'Show a toast' }}
    </button>
    @if (shown()) {
      <p class="toast" animate.enter="toast-in" animate.leave="toast-out">
        Naruto ordered a miso ramen
      </p>
    }
  `,
  styles: `
    .toast {
      margin-top: 8px;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--surface-2);
      border: 1px solid var(--border);
    }

    /* ENTER: the class is on the element only while this animation runs */
    .toast-in {
      animation: toast-in 300ms ease-out;
    }

    /* LEAVE: the element stays in the DOM until this animation ends */
    .toast-out {
      animation: toast-out 250ms ease-in forwards;
    }

    @keyframes toast-in {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
    }

    @keyframes toast-out {
      to {
        opacity: 0;
        transform: translateX(24px);
      }
    }

    /* people who ask for less motion get no animation: Angular removes the element at once */
    @media (prefers-reduced-motion: reduce) {
      .toast-in,
      .toast-out {
        animation: none;
      }
    }
  `,
})
export class Toast {
  readonly shown = signal(false);
}
