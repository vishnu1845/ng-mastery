## Definition

**Internationalization (i18n)** means building an app so it can be shown in many languages. In Angular you mark every text a user sees: an **`i18n` attribute** on an element, `i18n-title` (or `i18n-` plus any attribute name) for an attribute, and the **`$localize`** tag for strings in [[typescript|TypeScript]]. The compiler turns each marked text into a **message** with an **id**, and `ng extract-i18n` copies every message into one file for the translators. It all needs the `@angular/localize` package: `ng add @angular/localize` installs it and puts `@angular/localize/init` in the app's `polyfills`.

## Example

<!-- prettier-ignore -->
```html
<!-- meaning|description@@custom-id: every part is optional -->
<h4 i18n="menu card|The heading of the menu card@@menuTitle">Today's ramen</h4>
<p i18n="greeting|Says hello to the customer">Welcome, {{ name() }}!</p>
<p i18n="order size">{bowls(), plural, =0 {No bowls yet} =1 {One bowl} other {{{ bowls() }} bowls}}</p>
<p i18n="broth">{broth(), select, mild {Mild broth} hot {Spicy broth} other {Classic broth}}</p>
<button title="More noodles, please" i18n-title i18n>Extra noodles</button>
```

```ts
// In TypeScript: :meaning|description@@id: before the text, :name: after a placeholder
const status = $localize`:order status:Ready in ${minutes}:minutes: minutes`;
```

```bash
ng extract-i18n --format=json --output-path=src/locale   # writes src/locale/messages.json
```

## Key points

- **Measured in the demo:** the menu card above, its messages, and the real `messages.json` that `ng extract-i18n` wrote for this site.

  | Measured                                                      | Result                                                                                                                      |
  | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
  | The rendered `<h4 i18n="…@@menuTitle">`                       | text `Today's ramen`; elements still carrying an `i18n` attribute: 0                                                        |
  | The plural ICU with 0, 1 and 5 bowls                          | `No bowls yet` · `One bowl` · `5 bowls`                                                                                     |
  | The select ICU with `mild`, `hot`, `classic`                  | `Mild broth` · `Spicy broth` · `Classic broth` (`classic` matched `other`)                                                  |
  | `ng extract-i18n --format=json` on this site                  | 14 messages; custom ids `hello`, `menuTitle`, `orderTitle`, `soupOfTheDay`; the rest are numbers like `5729254158603619368` |
  | `computeMsgId('Welcome, {$INTERPOLATION}!', 'greeting')`      | `2935952501642421402`, the same id as in `messages.json`                                                                    |
  | The same text with another description / meaning / no meaning | same id / new id / new id                                                                                                   |
  | `@@menuTitle`, then the text changes to `Today's specials`    | the id stays `menuTitle`: the old translation still matches                                                                 |
  | `<h4>` text on one line, `<button>` text on its own line      | `"Today's ramen"` and `" Extra noodles "`: the spaces are part of the message                                               |
  | `$localize` in TypeScript                                     | `"Hello Mikasa!"`, message `Hello {$name}!`; without `:name:` the placeholder is `PH`                                       |
  | `inject(LOCALE_ID)` with no locale set                        | `en-US` (`$localize.locale` is `undefined`)                                                                                 |
  | A template with `i18n`, rendered without the polyfill         | `ReferenceError: $localize is not defined`                                                                                  |

| `npm run format` wrapped `<p i18n>…</p>` onto its own lines (measured while writing this lesson) | a new id for `" {$INTERPOLATION} ordered {$ICU}. "`: the French translation stopped matching |

- **The id is a hash of the text and the meaning.** The description only helps the translator. So the same text with the same meaning is one message, translated once; change one word, and it becomes a new message that shows in the source language until someone translates it.
- **Custom ids** (`@@menuTitle`) never change, which makes translation files easier to diff. The catch: when the text changes, the old translation still matches, and nothing warns you.
- **ICU expressions** pick the wording at runtime: `plural` (`=0`, `=1`, and the language's own categories like `one`, `few`, `many`, `other`) and `select` (any string, with `other` as the fallback). Each ICU is its own message; the text around it gets an `{$ICU}` placeholder.
- **Placeholders:** an [[interpolation|interpolation]] becomes `{$INTERPOLATION}`, an element inside the text becomes `{$START_TAG_SPAN}…{$CLOSE_TAG_SPAN}`. Translators can move them but must not rename them.
- **Write marked text tight:** `<button i18n>Extra noodles</button>`. A line break inside the element becomes a space at each end of the message, and translators see it. **Watch the formatter:** when Prettier wraps a long `<p i18n>` onto new lines, the message gets those spaces and a new id, and its translations silently stop matching. Keep such templates short, or put `// prettier-ignore` above the `template`.
- **The markers are compile-time only:** `i18n` attributes never reach the [[dom|DOM]]. Use `<ng-container i18n>` to mark text that has no element of its own.
- **Setup:** `ng add @angular/localize` adds the package, `@angular/localize/init` to `polyfills` in [[angular-json|`angular.json`]], and `@angular/localize` to `types` in `tsconfig.app.json`. Importing `@angular/localize/init` from a [[component|component]] file instead also works, but the build warns: `Direct import of '@angular/localize/init' detected. This may lead to undefined behavior.`
- **i18n vs l10n:** i18n is preparing the app (marking text, using locale-aware [[pipe|pipes]]); localization (l10n) is making one language version (translating the messages).

## Say it like this

"I mark every visible text with an i18n attribute, attributes with i18n-title and similar, and TypeScript strings with the $localize tag. I can add a meaning, a description and a custom id. ng extract-i18n writes all messages into one file for translators. Plurals and choices use ICU expressions. In the demo, the extracted file held fourteen messages, each id was a hash of the text and the meaning, so a changed description kept the id, and a template rendered without the localize polyfill threw a ReferenceError."
