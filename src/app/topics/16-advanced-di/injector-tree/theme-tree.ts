import { Component, inject, InjectionToken, input } from '@angular/core';

// THE TOKEN: the root injector creates a default the first time someone asks
export const THEME = new InjectionToken<string>('THEME', {
  providedIn: 'root',
  factory: () => 'root default',
});

// One look for every injector box, so the nesting reads as a tree
const BOX_STYLES = `
  :host {
    display: grid;
    gap: var(--space-2);
    min-width: 0;
    padding: var(--space-3);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    background: color-mix(in oklab, var(--raised) 60%, transparent);
  }
  :host(.is-empty) {
    border-style: dashed;
  }
  .label {
    margin: 0;
    color: var(--text-faint);
    font-size: var(--fs-xs);
    overflow-wrap: anywhere;
  }
`;

// THE READER: asks for THEME and shows what it got
@Component({
  selector: 'app-theme-widget',
  template: '<span class="where">{{ where() }}</span> <strong class="mono">{{ theme }}</strong>',
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      align-items: baseline;
      font-size: var(--fs-sm);
    }
    .where {
      color: var(--text-muted);
    }
    strong {
      color: var(--accent);
    }
  `,
})
export class ThemeWidget {
  readonly where = input.required<string>();
  protected readonly theme = inject(THEME);
}

// THE BOXES: element injectors, some with a provider
@Component({
  selector: 'app-panel',
  providers: [{ provide: THEME, useValue: 'panel' }],
  template:
    '<p class="label mono">&lt;app-panel&gt; providers: THEME = \'panel\'</p><ng-content />',
  styles: BOX_STYLES,
})
export class Panel {}

@Component({
  selector: 'app-card',
  providers: [{ provide: THEME, useValue: 'card' }],
  template: '<p class="label mono">&lt;app-card&gt; providers: THEME = \'card\'</p><ng-content />',
  styles: BOX_STYLES,
})
export class Card {}

@Component({
  selector: 'app-plain-card',
  template: '<p class="label mono">&lt;app-plain-card&gt; no providers</p><ng-content />',
  styles: BOX_STYLES,
  host: { class: 'is-empty' },
})
export class PlainCard {}
