import { CurrencyPipe, DatePipe, DecimalPipe, PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Locale, LOCALES } from './locales';

/**
 * One receipt in any locale. Every pipe takes the locale as its last argument, so the language
 * can change at runtime here; without that argument the pipes follow LOCALE_ID.
 */
@Component({
  selector: 'app-receipt',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, DatePipe, DecimalPipe, PercentPipe],
  template: `
    <div class="fields">
      <label class="field">
        Locale
        <select data-testid="locale" (change)="locale.set($any($event.target).value)">
          @for (id of locales; track id) {
            <option [value]="id">{{ id }}</option>
          }
        </select>
      </label>
      <label class="field">
        Currency
        <select data-testid="currency" (change)="currency.set($any($event.target).value)">
          @for (code of currencies; track code) {
            <option [value]="code">{{ code }}</option>
          }
        </select>
      </label>
    </div>
    <dl class="receipt">
      <dt>Date</dt>
      <dd class="date">{{ orderedAt | date: 'medium' : 'UTC' : locale() }}</dd>
      <dt>Total</dt>
      <dd class="total">{{ 1234.5 | currency: currency() : 'symbol' : undefined : locale() }}</dd>
      <dt>Bowls sold this year</dt>
      <dd class="sold">{{ 1234567 | number: undefined : locale() }}</dd>
      <dt>Tip</dt>
      <dd class="tip">{{ 0.125 | percent: '1.0-1' : locale() }}</dd>
    </dl>
  `,
  styles: `
    .receipt {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 4px 12px;
      margin: 12px 0 0;
    }
    dt {
      color: var(--text-muted);
    }
    dd {
      margin: 0;
      font-family: var(--font-mono);
      overflow-wrap: anywhere;
    }
  `,
  styleUrls: ['../../41-build-compilation/_shared/build-lesson.scss'],
})
export class Receipt {
  protected readonly locales = LOCALES;
  protected readonly currencies = ['EUR', 'USD', 'JPY', 'INR'];
  protected readonly locale = signal<Locale>('en-US');
  protected readonly currency = signal('EUR');
  protected readonly orderedAt = new Date(Date.UTC(2026, 2, 15, 19, 30));
}
