## Definition

Translations come back from the translators as one file per language (XLIFF, XMB, JSON or ARB, keyed by message id). Angular can use them in two ways. **Build-time localization** (`"localize": true` in [[angular-json|`angular.json`]]) builds the app once per language: every message is replaced by its translation inside the JavaScript, and each language gets its own folder, like `/fr/`. **Runtime translation** loads the translations into the page with **`loadTranslations()`** from `@angular/localize` before Angular creates the [[component|components]], so one build serves every language. Either way, a [[template|template]] is translated once: switching the language means a reload.

## Example

```json
// angular.json: the project's locales, used by ng build --localize
"i18n": {
  "sourceLocale": "en-US",
  "locales": { "fr": "src/locale/messages.fr.json", "ja": "src/locale/messages.ja.json" }
}
```

```ts
// main.ts: runtime translation, before bootstrapping
import { loadTranslations } from '@angular/localize';

async function start(lang: string) {
  if (lang !== 'en-US') {
    const file = await fetch(`/i18n/messages.${lang}.json`).then((response) => response.json());
    loadTranslations(file.translations);
    $localize.locale = lang; // LOCALE_ID follows it
  }
  await bootstrapApplication(App, appConfig);
}

start(new URLSearchParams(location.search).get('lang') ?? 'en-US');
```

## Key points

- **Measured in the demo:** the order card in English, French and Japanese (`?lang=fr` reloads the page), `messages.fr.json` and `messages.ja.json` loaded at runtime, and a real `ng build --localize` of this site.

  | Measured                                                                      | Result                                                                                                          |
  | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
  | `?lang=fr`: the card                                                          | `Votre commande` · `Mikasa a commandé 2 bols.` · `Total : 19,00 €` · `Prêt dans 8 minutes`                      |
  | `$localize` in TypeScript, French loaded, then `clearTranslations()`          | `"Prêt dans 8 minutes"`, then `"Ready in 8 minutes"`                                                            |
  | A message with no translation                                                 | the source text, and a `console.warn`: `No translation found for "soupOfTheDay" ("Soup of the day").`           |
  | A translation that spells a placeholder `{$minute}`                           | the source text, and a `console.warn` about a placeholder name mismatch                                         |
  | French loaded, render A · clear, render A again · render B for the first time | `Votre commande` · `Votre commande` · `Your order`                                                              |
  | Japanese loaded, the bowls ICU with 0, 1, 5                                   | `まだありません` · `1杯` · `5杯` (Japanese has no singular)                                                     |
  | `$localize.locale = 'fr'` before `createApplication()`                        | the new app's `LOCALE_ID`: `fr` · this site's (already running): `en-US`                                        |
  | The server HTML of this page, without `withI18nSupport()`                     | `<app-order-card ngskiphydration="">`: the browser renders the card again                                       |
  | `ng build --localize` with fr and ja                                          | 3 folders, `en-US/`, `fr/`, `ja/`, 813 pages each; `fr/` pages have `<html lang="fr">` and `<base href="/fr/">` |
  | The French JavaScript                                                         | plain strings: `"Votre commande"`, and `$localize` in TypeScript became `` `Prêt dans ${…} minutes` ``          |
  | The polyfills file per language                                               | en-US 71 bytes, fr 2,823 bytes (the French locale data and `locale="fr"`), ja 1,501 bytes                       |
  | Messages with no translation during the build                                 | one build warning each: `No translation found for "soupOfTheDay" ("Soup of the day").`                          |

- **Translations are read when a component type is first created.** Angular builds a template's messages once and keeps them with the component type. A component first shown in French stays French after the translations are cleared, while one created later is English. That's why the demo reloads the page, and why real apps reload too.
- **[[localize|`$localize`]] in [[typescript|TypeScript]] runs every time,** so it can switch without a reload. Templates can't. Don't mix the two and expect one language.
- **Missing translations** don't fail at runtime: the source text shows and `console.warn` names the message. At build time they are warnings too, unless `"i18nMissingTranslation": "error"` is set in the build options.
- **[[locale-id|`LOCALE_ID`]] follows `$localize.locale`** when the app starts. Set it before [[bootstrapping|bootstrapping]], or provide `LOCALE_ID` yourself; an app that is already running keeps its value.
- **Build time vs runtime:** build time gives the fastest pages (no translation work in the browser, no `$localize` runtime, the locale's data built in) and one URL per language, but one build per language. Runtime gives one build and one URL, but the translations must load before bootstrap. Libraries like Transloco or ngx-translate translate with [[pipe|pipes]] and can switch without a reload, at the cost of more code and a different workflow.
- **With [[ssr|SSR]],** each language build has its own server [[bundle|bundle]]. Without `withI18nSupport()` in `provideClientHydration()`, the server marks components that contain i18n blocks `ngskiphydration`, so the browser renders them again instead of hydrating them.
- **Serve each folder under its [[base-href|base href]]** (`/fr/`, `/ja/`) and redirect `/` to the visitor's language (from `Accept-Language` or a cookie).

## Say it like this

"Angular can use translations at build time or at runtime. With localize in angular.json it builds one copy per language with the translations inlined, so the French build ships plain French strings. At runtime I call loadTranslations before bootstrapping. Either way a template is translated once, when its component is first created, so switching languages means a reload. In the demo, a card first rendered in French stayed French after clearing the translations, while $localize in TypeScript switched back at once, and a missing translation only logged a warning."
