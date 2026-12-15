## Definition

**`DomSanitizer`** is the [[service|service]] behind Angular's built-in protection. You can call **`sanitize(SecurityContext.HTML, value)`** to clean a value yourself, or mark a value as trusted with the **`bypassSecurityTrust…`** methods (`Html`, `Style`, `Script`, `Url`, `ResourceUrl`). A bypassed value is used exactly as given, so a bypass is a promise that the value can never contain an attacker's input. Some bindings, like an iframe's `[src]`, are **resource URLs** that load code: Angular refuses any plain string there and needs `bypassSecurityTrustResourceUrl()`.

## Example

```ts
export const PLAYER = 'https://www.youtube-nocookie.com/embed/';

@Component({
  selector: 'app-video-embed',
  template: `
    @if (src(); as src) {
      <iframe [src]="src" title="Video"></iframe>
    }
  `,
})
export class VideoEmbed {
  private readonly sanitizer = inject(DomSanitizer);
  readonly url = input('');

  // check first, then trust: only one known player, only a video id after it
  protected readonly src = computed(() => {
    const url = this.url();
    const allowed = url.startsWith(PLAYER) && /^[\w-]{11}$/.test(url.slice(PLAYER.length));
    return allowed ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });
}
```

## Key points

- **Measured in the demo:**

  | Measured                                                            | Result                                                                                                    |
  | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
  | iframe `[src]` with a plain string, even this site's own page       | throws NG0904 (`unsafe value used in a resource URL context` in development, the code only in production) |
  | iframe `[src]` with `bypassSecurityTrustResourceUrl(url)`           | `src="/security/player.html"`                                                                             |
  | `sanitize(SecurityContext.HTML, ` the image payload `)`             | `<img src="/x-broken.png">Nice pic`: same cleaning as `[innerHTML]`                                       |
  | `sanitize(SecurityContext.URL, 'javascript:…')`                     | `unsafe:javascript:…`                                                                                     |
  | `[innerHTML]` with `bypassSecurityTrustHtml(` the image payload `)` | `onerror` kept, scripts that ran: 1                                                                       |
  | `[href]` with `bypassSecurityTrustHtml('https://…')`                | `Required a safe URL, got a HTML`: the trust must match the binding                                       |
  | `sanitize(SecurityContext.SCRIPT, 'alert(1)')`                      | throws `unsafe value used in a script context`: scripts are never sanitized, only trusted                 |
  | `VideoEmbed` with a player URL, then another site                   | `iframe src="https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ"` · `Refused: not a … URL`                |

- **Bypass only values you control or have checked** against a strict allowlist. Never bypass raw user input: the demo shows a trusted payload running at once.
- **Put the check and the bypass in one place** (a [[component|component]] like `VideoEmbed` or a small service), not `bypassSecurityTrustHtml()` scattered in [[template|templates]] or a generic "safe" [[pipe|pipe]].
- To show user HTML, let Angular sanitize it (`[innerHTML]`) or clean it on the server. `sanitize()` gives the same result in code.
- Search a codebase for `bypassSecurityTrust` during reviews; every hit needs a reason.

## Say it like this

"DomSanitizer is the service behind Angular's protection. I can sanitize a value myself, or mark it trusted with a bypassSecurityTrust method, which turns protection off for that value. Iframe src is a resource URL, so Angular refuses any plain string with NG0904, even my own page. I only bypass after checking an allowlist, like one video player. In the demo, a trusted HTML payload kept its onerror handler and ran, and trusting HTML for an href failed with Required a safe URL."
