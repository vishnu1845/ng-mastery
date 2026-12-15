## Definition

**Cross-site scripting (XSS)** is when an attacker gets their own script to run in your page, usually by hiding it in text your app shows: a comment, a user name, a link. Angular blocks it by default. **[[interpolation|Interpolation]]** (`{{ }}`) always inserts plain text, so HTML shows up as characters. Bindings that can carry code are **[[sanitization|sanitized]]**: `[innerHTML]` keeps safe tags but drops scripts and event handlers, and `[href]`/`[src]` get an `unsafe:` prefix when they start with `javascript:`.

## Example

```ts
@Component({
  selector: 'app-comment-preview',
  template: `
    <p>{{ comment() }}</p>
    <div [innerHTML]="comment()"></div>
    <a [href]="website()">Website</a>
  `,
})
export class CommentPreview {
  readonly comment = input('');
  readonly website = input('https://example.com');
}
```

## Key points

- **Measured in the demo** (each attack only adds 1 to a counter):

  | Measured                                             | Result                                                                                                           |
  | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
  | `{{ comment }}` with `<b>Mikasa</b> was here`        | shows the tags as text; the DOM has `&lt;b&gt;Mikasa&lt;/b&gt;`                                                  |
  | `[innerHTML]` with the same text                     | `<b>Mikasa</b> was here`: safe tags stay                                                                         |
  | `[innerHTML]` with `<img src=… onerror="…">`         | `<img src="/x-broken.png">Nice pic`: `onerror` removed, scripts that ran: 0                                      |
  | `[innerHTML]` with `<script>…</script>Hello`         | `Hello`: the whole script is gone                                                                                |
  | `[innerHTML]` with `id`, `class`, `style` and a link | `<p class="note">Hi <a href="…" target="_blank">link</a></p>`: `id` and `style` removed too                      |
  | `[href]` with `javascript:…`                         | `unsafe:javascript:…`: the link cannot run code                                                                  |
  | `console.warn` while sanitizing                      | development: 2 warnings (`sanitizing HTML stripped some content`, `sanitizing unsafe URL value`) · production: 0 |
  | No Angular: `element.innerHTML = ` the image payload | the broken image fired `onerror`: scripts that ran: 1                                                            |

- **Interpolation is always safe.** Prefer `{{ }}` and real templates over building HTML strings.
- **`[innerHTML]` is sanitized, not escaped:** bold and links stay, scripts, `on*` handlers, `style` and `id` go. Expect a dev-mode warning when something was removed.
- **The danger is code that skips Angular:** `element.innerHTML = …`, `document.write`, `insertAdjacentHTML`, or a [[template]] built from user strings. The last row is exactly that bug.
- Server-side templates that mix with Angular templates are a risk too: never let the server put user text inside `{{ }}` of a page Angular compiles.
- Sanitizing protects the browser. The server must still validate and escape data it stores and sends to other clients.

## Say it like this

"XSS means an attacker's script runs in my page, usually hidden in text the app shows. Angular protects me by default: interpolation always renders text, and bindings like innerHTML and href are sanitized. In the demo, an image with an onerror handler bound to innerHTML lost its handler and ran nothing, a script tag vanished, and a javascript link became unsafe colon. The same payload written with plain element.innerHTML ran at once, so the real risk is code that skips Angular."
