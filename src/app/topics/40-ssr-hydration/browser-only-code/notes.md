## Definition

With [[ssr|SSR]] the same [[component|component]] runs **twice**: once on the server (in [[node-js|Node.js]], with no `window`, `localStorage` or real layout) and once in the browser. Code that touches browser globals must only run in the browser. Angular gives three tools: **`isPlatformBrowser(inject(PLATFORM_ID))`** to branch, **`afterNextRender()`** / `afterEveryRender()` for [[dom|DOM]] work (they **never run on the server**), and **`inject(DOCUMENT)`**, which works on both sides because the server has its own document for the page being rendered.

## Example

```ts
export class PlatformProbe {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly path = inject(DOCUMENT).location.pathname; // fine on both sides
  protected readonly saved = this.browser ? `${localStorage.length} keys` : 'skipped';
  protected readonly width = signal('not measured');

  constructor() {
    afterNextRender(() => this.width.set(`${window.innerWidth}px`)); // browser only
  }
}
```

## Key points

- **Measured in the demo** (one probe component, read from the server HTML and from a real page load):

  | Reading                              | Server HTML                  | Browser, after hydration |
  | ------------------------------------ | ---------------------------- | ------------------------ |
  | `isPlatformBrowser()`                | server                       | browser                  |
  | `typeof window`                      | `undefined`                  | `object`                 |
  | `localStorage` (guarded)             | skipped on the server        | `N keys`                 |
  | Width set in `afterNextRender()`     | **not measured** (never ran) | `400px`                  |
  | `inject(DOCUMENT).location.pathname` | `/ssr-hydration/…/probe`     | the same path            |

- **`window` in a constructor, rendered on the server:** the server logs `ReferenceError: window is not defined`, still answers **status 200**, and that component is **missing from the HTML**. The browser then renders it (measured: "The window is Npx wide"). Nothing crashes, but the [[seo|SEO]] content and the fast first paint are gone, and the server log fills with errors.
- **The demo page is a `RenderMode.Server` [[route|route]]**, so the error happens on each request and the server log shows it every time.
- **Prefer `afterNextRender()`** for anything that measures or touches the DOM (sizes, focus, charts, third-party widgets). Use `isPlatformBrowser` for logic that must not run on the server (localStorage, timers that would keep the server busy).
- **Use `inject(DOCUMENT)`, not the global `document`.** The global doesn't exist on the server. Note the server's DOM is limited: `append()` is missing there (this topic's SEO lesson hit it), `appendChild()` and `setAttribute()` work.
- **Old vs new:** `ngOnInit` + `if (isPlatformBrowser)` was the old pattern for DOM work. `afterNextRender()` (v17+) says the intent and needs no check.

## Say it like this

"With SSR every component runs twice: on the server in Node with no window or localStorage, then in the browser. I guard browser globals with isPlatformBrowser, put DOM work in afterNextRender, which never runs on the server, and inject DOCUMENT instead of using the global. In my demo the server HTML said window is undefined and the afterNextRender width was never measured, while the browser showed both. A component reading window in its constructor was simply missing from the server HTML, and the server logged the error."
