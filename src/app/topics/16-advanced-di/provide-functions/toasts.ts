import {
  Component,
  EnvironmentProviders,
  inject,
  InjectionToken,
  makeEnvironmentProviders,
  Service,
  signal,
} from '@angular/core';

// THE LIBRARY'S CONFIG
export interface ToastConfig {
  position: 'top' | 'bottom';
  duration: number;
  label: string;
}

const DEFAULTS: ToastConfig = { position: 'bottom', duration: 2000, label: 'App' };

export const TOAST_CONFIG = new InjectionToken<ToastConfig>('TOAST_CONFIG');

// THE LIBRARY'S SERVICE: reads the config it was set up with
@Service({ autoProvided: false })
export class ToastService {
  readonly config = inject(TOAST_CONFIG);
  readonly toasts = signal<string[]>([]);

  show(text: string): void {
    this.toasts.update((toasts) => [...toasts, text]);
    setTimeout(() => this.toasts.update((toasts) => toasts.slice(1)), this.config.duration);
  }
}

// THE ONE FUNCTION AN APP CALLS: provideToasts({ position: 'top' })
export function provideToasts(config: Partial<ToastConfig> = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: TOAST_CONFIG, useValue: { ...DEFAULTS, ...config } },
    ToastService,
  ]);
}

// A SCREEN THAT USES IT, without knowing how it was configured
@Component({
  selector: 'app-toast-screen',
  template: `
    <div class="screen" [class.top]="toasts.config.position === 'top'">
      <p class="mono label">
        {{ toasts.config.label }}: {{ toasts.config.position }}, {{ toasts.config.duration }} ms
      </p>
      <button type="button" (click)="toasts.show('Saved')">Show a toast</button>
      <div class="toasts" aria-live="polite">
        @for (toast of toasts.toasts(); track $index) {
          <p class="toast">{{ toast }}</p>
        }
      </div>
    </div>
  `,
  styles: `
    .screen {
      position: relative;
      display: grid;
      gap: var(--space-3);
      align-content: start;
      justify-items: start;
      min-height: 11rem;
      padding: var(--space-3);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
    }
    .label {
      margin: 0;
      color: var(--text-muted);
      font-size: var(--fs-xs);
    }
    .toasts {
      position: absolute;
      right: var(--space-3);
      bottom: var(--space-3);
      left: var(--space-3);
      display: grid;
      gap: var(--space-1);
    }
    .top .toasts {
      top: 4.25rem;
      bottom: auto;
    }
    .toast {
      margin: 0;
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-sm);
      background: var(--accent);
      color: var(--bg);
      font-size: var(--fs-sm);
    }
  `,
})
export class ToastScreen {
  protected readonly toasts = inject(ToastService);
}
