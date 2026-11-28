import { Component, inject, InjectionToken, input } from '@angular/core';

export const TONE = new InjectionToken<string>('TONE');

// A READER: shows which TONE it got and where it sits
@Component({
  selector: 'app-tone-reader',
  template: '{{ where() }} → <strong class="mono">{{ tone }}</strong>',
  styles: `
    :host {
      display: block;
      font-size: var(--fs-sm);
    }
    strong {
      color: var(--accent);
    }
  `,
})
export class ToneReader {
  readonly where = input.required<string>();
  protected readonly tone = inject(TONE);
}

const CARD_STYLES = `
  :host {
    display: grid;
    gap: var(--space-2);
    padding: var(--space-3);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
  }
  .label { margin: 0; color: var(--text-faint); font-size: var(--fs-xs); overflow-wrap: anywhere; }
  .slot { padding: var(--space-2); border: 1px dashed var(--border-strong); border-radius: var(--radius-sm); }
`;

// THE SAME CARD, TWO WAYS: providers vs viewProviders
@Component({
  selector: 'app-card-providers',
  imports: [ToneReader],
  providers: [{ provide: TONE, useValue: 'card' }],
  template: `
    <p class="label mono">providers: TONE = 'card'</p>
    <app-tone-reader where="in the card's own template" />
    <div class="slot"><ng-content /></div>
  `,
  styles: CARD_STYLES,
})
export class CardWithProviders {}

@Component({
  selector: 'app-card-view-providers',
  imports: [ToneReader],
  viewProviders: [{ provide: TONE, useValue: 'card' }],
  template: `
    <p class="label mono">viewProviders: TONE = 'card'</p>
    <app-tone-reader where="in the card's own template" />
    <div class="slot"><ng-content /></div>
  `,
  styles: CARD_STYLES,
})
export class CardWithViewProviders {}
