## Definition

Angular's **`DatePipe`**, **`DecimalPipe`** (`number`), **`PercentPipe`** and **`CurrencyPipe`** format for a **locale**: the separators, where the currency symbol goes, the order of day and month. They read the **`LOCALE_ID`** token (default `en-US`), or take a locale as their last argument. Angular formats with its own copy of the CLDR locale data, and only `en-US` is built in: every other locale needs **`registerLocaleData()`** first. The currency [[pipe|pipe]] also reads **`DEFAULT_CURRENCY_CODE`** (default `USD`), and the date pipe reads **`DATE_PIPE_DEFAULT_OPTIONS`**.

## Example

```ts
// app.config.ts
import { DATE_PIPE_DEFAULT_OPTIONS, registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';

registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: LOCALE_ID, useValue: 'fr' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' },
    { provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: 'longDate', timezone: 'UTC' } },
  ],
};
```

```html
<p>{{ total | currency }}</p>
<p>{{ total | currency: 'JPY' : 'symbol' : undefined : 'ja' }}</p>
<p>{{ orderedAt | date: 'shortDate' : 'UTC' : locale() }}</p>
```

## Key points

- **Measured in the demo:** the same price (1234.5) and the same moment (15 March 2026, 19:30 UTC) in five locales, and the [[provider|providers]] around the pipes.

  | Measured                                                            | Result                                                                                                                              |
  | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
  | Nothing provided                                                    | `LOCALE_ID` `en-US`, `DEFAULT_CURRENCY_CODE` `USD`: `$1,234.50` · `1,234,567` · `March 15, 2026`                                    |
  | EUR in en-US, fr, de, ja, hi                                        | `€1,234.50` · `1 234,50 €` · `1.234,50 €` · `€1,234.50` · `€1,234.50`                                                               |
  | The spaces in the French and the German price                       | fr: U+202F (between the thousands) and U+00A0 (before €) · de: U+00A0                                                               |
  | `shortDate` in en-US, fr, de, ja, hi                                | `3/15/26` · `15/03/2026` · `15.03.26` · `2026/03/15` · `15/3/26`                                                                    |
  | JPY, INR in hi, CAD as `symbol` / `symbol-narrow` / `code`          | `¥1,235` · `₹1,234.50` · `CA$1.00` · `$1.00` · `CAD1.00`                                                                            |
  | `number` for `en-IN` (no data registered) vs `hi`                   | en-IN `1,234,567` (US grouping) · hi `12,34,567` · Intl en-IN `12,34,567`                                                           |
  | `shortDate` for `en-GB` (no data registered)                        | Angular `3/15/26` (US order!) · Intl en-GB `15/03/2026`                                                                             |
  | `currency` for `pt` (never registered)                              | dev: `NG0701: Missing locale data for the locale "pt".` · production: `NG0701`                                                      |
  | `date` for `pt` (never registered)                                  | dev: `NG02100: InvalidPipeArgument: 'NG0701: Missing locale data for the locale "pt".' for pipe 'DatePipe'` · production: `NG02100` |
  | `LOCALE_ID` `'fr'` in a component's `providers`                     | `1 234,50 $US` · `1 234 567` · `15 mars 2026`                                                                                       |
  | `DEFAULT_CURRENCY_CODE` `'EUR'`, `{{ 5 \| currency }}`              | `€5.00`                                                                                                                             |
  | `DATE_PIPE_DEFAULT_OPTIONS` `longDate`, `+0900`, `{{ at \| date }}` | `March 16, 2026` (19:30 UTC is already the next day in Tokyo)                                                                       |
  | Angular's `formatCurrency()` vs `Intl.NumberFormat`, EUR            | the same text in 5 of 5 locales                                                                                                     |

- **Only `en-US` is built in.** Register each other locale once, before anything formats for it: `registerLocaleData(localeFr)`. A locale that was never registered throws NG0701 (the currency pipe) or NG02100 (the date, number and percent pipes, with NG0701 inside the message).
- **The silent trap:** `en-GB`, `en-IN` and every other `en-…` locale fall back to the built-in `en` data instead of throwing. British dates come out as `3/15/26` and Indian numbers lose their lakh grouping. Register them like any other locale.
- **Pipes take the locale as the last argument**, so one page can show several locales at once (the live demo). Without it they use `LOCALE_ID`, which a [[component|component]] can provide for its own subtree.
- **`DEFAULT_CURRENCY_CODE` doesn't follow the locale.** With `LOCALE_ID` `fr` the default is still US dollars (`$US`): set both, or pass the currency every time.
- **The number of decimals follows the currency**: yen has none (`¥1,235`), most others have two. `digitsInfo` like `'1.0-0'` overrides it.
- **Invisible spaces:** French separates thousands with a narrow no-break space (U+202F), and many locales put a no-break space (U+00A0) before the symbol. A test that types a normal space will fail; compare with the pipe's own output.
- **Time zones:** the date pipe uses the browser's zone unless you pass one (`'UTC'`, `'+0900'`) or set it in `DATE_PIPE_DEFAULT_OPTIONS`. The server and the browser can be in different zones, so pass one for dates rendered on the server.
- **Angular data vs `Intl`:** the pipes use Angular's own CLDR copy (one file per locale in your [[bundle|bundle]]). The browser's `Intl` already knows every locale. The old `getLocale…()` helpers are deprecated since v18 in favour of `Intl`, but the pipes still need registered data.
- **With build-time localization** (`localize` in [[angular-json|`angular.json`]]), the CLI registers each locale's data and sets `LOCALE_ID` for every locale build by itself.

## Say it like this

"The date, number, percent and currency pipes format for the locale in LOCALE_ID, which is en-US by default, or for a locale passed as their last argument. Only en-US is built in, so I register every other locale with registerLocaleData. I also set DEFAULT_CURRENCY_CODE, because it stays US dollars whatever the locale. In the demo, French prices used narrow no-break spaces, an unregistered locale threw NG0701, and en-GB silently printed US-style dates because unregistered English locales fall back to the en data."
