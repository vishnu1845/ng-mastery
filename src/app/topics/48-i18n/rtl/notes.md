## Definition

Arabic, Hebrew, Persian and Urdu are written **right to left (RTL)**. The HTML **`dir` attribute** (`dir="rtl"`) flips the direction of an element and everything inside it: text starts on the right, flex rows run from right to left, and **logical CSS properties** like `margin-inline-start` and `inset-inline-start` move to the other side. Physical properties like `margin-left` don't move. Angular adds no RTL switch of its own: you set `dir` and `lang` on `<html>` (or on part of the page), and the Angular CDK's **`Directionality`** [[service|service]] tells [[component|components]] which direction they are in.

## Example

```ts
// In the root component: the direction follows the language
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly locale = inject(LOCALE_ID);

  constructor() {
    const rtl = new Intl.Locale(this.locale).getTextInfo().direction === 'rtl';
    this.document.documentElement.lang = this.locale;
    this.document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  }
}
```

```css
/* LOGICAL: mirrors by itself */
.order {
  border-inline-start: 4px solid;
}
.order .price {
  margin-inline-start: auto;
}
[dir='rtl'] .order .next-arrow {
  transform: scaleX(-1);
}
```

## Key points

- **Measured in the demo:** a 200px box rendered with `dir="ltr"`, then `dir="rtl"`, and the CDK's `Directionality` in different places.

  | Measured                                                           | Result                                                                          |
  | ------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
  | The `direction` children get                                       | ltr: `ltr` · rtl: `rtl`                                                         |
  | `margin-inline-start: 16px` (logical)                              | ltr: 16px gap on the left · rtl: 16px gap on the right                          |
  | `margin-left: 16px` (physical)                                     | 16px on the left in both                                                        |
  | `display: flex` with two items                                     | ltr: the first item is left of the second · rtl: right of it                    |
  | `position: absolute; inset-inline-start: 0`                        | ltr: at the left edge · rtl: at the right edge                                  |
  | `inject(Directionality)` under `<div dir="rtl">`                   | with the CDK's `Dir` imported: `rtl` · without it: `ltr` (the page's direction) |
  | `[dir]` from ltr to rtl and back                                   | `(dirChange)` events: `rtl`, `ltr`                                              |
  | `dir="auto"` around Arabic text                                    | browser: `rtl` · CDK: `ltr` (it reads `navigator.language`, `en-US`)            |
  | Root `Directionality` with `<html dir="rtl">`, then changed to ltr | `rtl`, and still `rtl` after the change                                         |
  | Direction of ar, he, fa, ur, en, ja                                | `getLocaleDirection('ar')`: `rtl` · Intl: rtl, rtl, rtl, rtl, ltr, ltr          |
  | `{{ 1234.5 \| number }}` in `ar` and `ar-EG`                       | Angular `1,234.5` in both · Intl ar `1,234.5`, ar-EG `١٬٢٣٤٫٥`                  |

- **Write logical CSS** from the start: `margin-inline-start/end`, `padding-inline`, `inset-inline-start`, `border-inline-start`, `text-align: start`. Flexbox and grid already follow the direction. Then one `dir` attribute mirrors the whole layout.
- **Icons that point somewhere** (arrows, "next", "back") need flipping by hand, for example `[dir='rtl'] .arrow { transform: scaleX(-1); }`. Logos, clocks and media controls stay as they are.
- **Set `lang` and `dir` together** on `<html>`: `lang` picks fonts, hyphenation and the screen reader's voice; `dir` picks the direction.
- **The CDK's `Directionality`** (from `@angular/cdk/bidi`) is what Angular Material and CDK overlays read. The root one reads `dir` from `<body>` or `<html>` once, when it's created, and never again. Inside the app, import the `Dir` [[directive|directive]] (selector `[dir]`): only then does an element with `dir` provide its own `Directionality`, with a `dirChange` output and a `valueSignal`.
- **`dir="auto"`** means different things: the browser looks at the text, the CDK looks at the browser's language. Give the CDK a real `ltr` or `rtl`.
- **The direction of a locale:** `getLocaleDirection()` from `@angular/common` is deprecated since v18 (and needs registered data); `new Intl.Locale('ar').getTextInfo().direction` works in current browsers.
- **Digits:** Angular's locale data prints Latin digits even for `ar-EG`, where `Intl` uses Arabic-Indic digits. Pick one and use it everywhere, so the same page doesn't mix both.
- **Mixed text:** a Latin name inside Arabic text (or the reverse) can make punctuation jump. Wrap user-provided names in `<bdi>` to isolate them.

## Say it like this

"For right-to-left languages I set lang and dir on the html element and write logical CSS, like margin-inline-start and inset-inline-start, so the layout mirrors by itself. Flexbox and grid already follow the direction; arrow icons I flip by hand. Components read the direction from the CDK's Directionality. In the demo, a logical margin moved to the right side in RTL while a physical one stayed on the left, and a plain dir attribute didn't change Directionality until the CDK's Dir directive was imported."
