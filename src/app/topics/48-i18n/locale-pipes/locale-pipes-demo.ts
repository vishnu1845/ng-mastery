import {
  CurrencyPipe,
  DATE_PIPE_DEFAULT_OPTIONS,
  DatePipe,
  DecimalPipe,
  formatCurrency,
  formatDate,
  formatNumber,
} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DEFAULT_CURRENCY_CODE,
  EnvironmentInjector,
  inject,
  isDevMode,
  LOCALE_ID,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { LOCALES } from './locales';
import { Receipt } from './receipt';

// PROBES: the same template under different providers

const ORDERED_AT = new Date(Date.UTC(2026, 2, 15, 19, 30));

@Component({
  selector: 'app-plain-probe',
  imports: [CurrencyPipe, DatePipe, DecimalPipe],
  template: `{{ 1234.5 | currency }} · {{ 1234567 | number }} ·
    {{ at | date: 'longDate' : 'UTC' }}`,
})
class PlainProbe {
  protected readonly at = ORDERED_AT;
}

@Component({
  selector: 'app-french-probe',
  imports: [CurrencyPipe, DatePipe, DecimalPipe],
  providers: [{ provide: LOCALE_ID, useValue: 'fr' }],
  template: `{{ 1234.5 | currency }} · {{ 1234567 | number }} ·
    {{ at | date: 'longDate' : 'UTC' }}`,
})
class FrenchProbe {
  protected readonly at = ORDERED_AT;
}

@Component({
  selector: 'app-euro-probe',
  imports: [CurrencyPipe],
  providers: [{ provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' }],
  template: `{{ 5 | currency }}`,
})
class EuroProbe {}

@Component({
  selector: 'app-date-options-probe',
  imports: [DatePipe],
  providers: [
    { provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: 'longDate', timezone: '+0900' } },
  ],
  template: `{{ at | date }}`,
})
class DateOptionsProbe {
  protected readonly at = ORDERED_AT;
}

// MEASURING

/** Shows the invisible spaces CLDR uses, so they can be compared. */
const spaces = (text: string) =>
  [...new Set([...text].filter((c) => /\s/.test(c)))]
    .map((c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`)
    .join(', ') || 'none';

const thrown = (run: () => unknown) => {
  try {
    return `no error: ${String(run())}`;
  } catch (error) {
    return (error as Error).message;
  }
};

/** Production builds drop the error text and keep only the code. */
const thrownInBuild = (run: () => unknown) =>
  `${isDevMode() ? 'development' : 'production'} build: ${thrown(run)}`;

@Component({
  selector: 'app-locale-pipes-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, Receipt],
  templateUrl: './locale-pipes-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class LocalePipesDemo {
  private readonly env = inject(EnvironmentInjector);

  private text(type: Parameters<typeof measure>[0]) {
    return measure(type, this.env, ({ host }) => host.textContent!.trim());
  }

  protected readonly cases: Case[] = [
    {
      code: 'LOCALE_ID and DEFAULT_CURRENCY_CODE when nothing is provided',
      run: async () =>
        `${this.env.get(LOCALE_ID)}, ${this.env.get(DEFAULT_CURRENCY_CODE)} · ${await this.text(PlainProbe)}`,
    },
    {
      code: "{{ 1234.5 | currency: 'EUR' : 'symbol' : undefined : locale }} in 5 locales",
      run: () =>
        LOCALES.map((locale) => `${locale}: ${formatCurrency(1234.5, locale, '€', 'EUR')}`).join(
          ' · ',
        ),
    },
    {
      code: 'The spaces in the French and the German price',
      run: () =>
        `fr: ${spaces(formatCurrency(1234.5, 'fr', '€', 'EUR'))} · de: ${spaces(formatCurrency(1234.5, 'de', '€', 'EUR'))}`,
    },
    {
      code: "{{ orderedAt | date: 'shortDate' : 'UTC' : locale }} in 5 locales",
      run: () =>
        LOCALES.map(
          (locale) => `${locale}: ${formatDate(ORDERED_AT, 'shortDate', locale, 'UTC')}`,
        ).join(' · '),
    },
    {
      code: "{{ 1234.5 | currency: 'JPY' }}, 'INR' in hi, and CAD as symbol, symbol-narrow, code",
      run: () => {
        const pipe = new CurrencyPipe('en-US');
        return [
          pipe.transform(1234.5, 'JPY'),
          pipe.transform(1234.5, 'INR', 'symbol', undefined, 'hi'),
          pipe.transform(1, 'CAD', 'symbol'),
          pipe.transform(1, 'CAD', 'symbol-narrow'),
          pipe.transform(1, 'CAD', 'code'),
        ].join(' · ');
      },
    },
    {
      code: "{{ 1234567 | number: undefined : 'en-IN' }} (no data registered) vs 'hi'",
      run: () =>
        `en-IN: ${formatNumber(1234567, 'en-IN')} · hi: ${formatNumber(1234567, 'hi')} · Intl en-IN: ${new Intl.NumberFormat('en-IN').format(1234567)}`,
    },
    {
      code: "{{ orderedAt | date: 'shortDate' : 'UTC' : 'en-GB' }} with no en-GB data",
      run: () =>
        `Angular: ${formatDate(ORDERED_AT, 'shortDate', 'en-GB', 'UTC')} · Intl en-GB: ${new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(ORDERED_AT)}`,
    },
    {
      code: "{{ 1234.5 | currency: 'EUR' : 'symbol' : undefined : 'pt' }}, pt never registered",
      run: () =>
        thrownInBuild(() =>
          new CurrencyPipe('en-US').transform(1234.5, 'EUR', 'symbol', undefined, 'pt'),
        ),
    },
    {
      code: "{{ orderedAt | date: 'short' : undefined : 'pt' }}, pt never registered",
      run: () =>
        thrownInBuild(() => new DatePipe('en-US').transform(ORDERED_AT, 'short', undefined, 'pt')),
    },
    {
      code: "providers: [{ provide: LOCALE_ID, useValue: 'fr' }] on a component",
      run: () => this.text(FrenchProbe),
    },
    {
      code: "providers: [{ provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' }], {{ 5 | currency }}",
      run: () => this.text(EuroProbe),
    },
    {
      code: "DATE_PIPE_DEFAULT_OPTIONS: { dateFormat: 'longDate', timezone: '+0900' }, {{ at | date }}",
      run: () => this.text(DateOptionsProbe),
    },
    {
      code: "Angular's formatCurrency() vs Intl.NumberFormat for EUR in the 5 locales",
      run: () => {
        const differ = LOCALES.filter(
          (locale) =>
            formatCurrency(1234.5, locale, '€', 'EUR') !==
            new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(1234.5),
        );
        return `the same text in ${LOCALES.length - differ.length} of ${LOCALES.length}${differ.length ? ` · different: ${differ.map((l) => `${l} (${new Intl.NumberFormat(l, { style: 'currency', currency: 'EUR' }).format(1234.5)})`).join(', ')}` : ''}`;
      },
    },
  ];
}
