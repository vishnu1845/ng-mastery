## Definition

**Hydration** is how Angular takes over server-rendered HTML: instead of throwing the server's [[dom|DOM]] away and building it again, it **walks the existing nodes**, matches them to the [[component|component]] [[template|templates]] (guided by the `ngh` attributes and the `__nghData__` in the `ng-state` script) and attaches listeners. It is on with `provideClientHydration()`. **Event replay** covers the gap before that: a tiny inline script captures clicks and other events on elements marked with **`jsaction`**, and Angular **replays** them once [[app-stability|the app is stable]]. In Angular 22 event replay is **on by default** with `provideClientHydration()` (it comes with [[incremental-hydration|incremental hydration]]).

## Example

```ts
// app.config.ts: hydration, event replay, incremental hydration and the HTTP transfer cache
export const appConfig: ApplicationConfig = {
  providers: [provideClientHydration()],
};

// the server HTML of a button with a (click) listener
// <button jsaction="click:;">Likes: 0</button>
```

## Key points

- **Measured in the demo** (a sandbox app that hydrates server HTML, plus a real page load that waits 1.5 s before hydrating):

  | What                                                     | Result                                                                                         |
  | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
  | Hydrate `<app-greeting>` on its server HTML              | `<p>` reused: **true** · `<button>` reused: **true**                                           |
  | The same HTML, an app without `provideClientHydration()` | reused: **false**: thrown away and created again                                               |
  | Click the server's `<button>` after hydration            | "Likes: 1": the listener is attached to the old node                                           |
  | The template starts with `<div>`, the server sent `<p>`  | development: throws **NG0500** · production: **no check**, the element stays a `<p>`           |
  | The server HTML of the slow page                         | `<app-like-counter ngh="…">` · `<button jsaction="click:;">` · the event-capture script inline |
  | Click the button **before** hydration                    | right after the click: "Likes: 0" · after hydration: **"Likes: 1"**                            |

- **Why reuse matters:** no flicker, no layout shift ([[cls|CLS]]), focus and scroll position kept, and less work for the browser.
- **The replay happens when the app is stable**, a moment after the component hydrates. Then Angular removes the `jsaction` attributes (the demo waits for that).
- **Mismatch checks are development-only.** In development a mismatch throws NG0500 with a picture of the expected DOM. In production Angular trusts the server DOM and checks nothing (measured: the wrong `<p>` just stays), so test [[ssr|SSR]] pages in development too. Usual causes: the template differs between server and browser (`isPlatformBrowser` in a template), invalid HTML the browser's parser fixes, or code that edits the DOM by hand.
- **Same data, same HTML:** if the browser renders different data than the server (a random number, `new Date()`, a value from `localStorage`), text just changes, but a different element structure is a mismatch.
- **Old vs new:** before v16 Angular re-rendered the whole page after SSR (destructive [[hydration|hydration]]). Event replay arrived in v18 as `withEventReplay()`; in v22 `provideClientHydration()` turns it on by itself.

## Say it like this

"Hydration means Angular reuses the server's DOM instead of building it again: it walks the nodes, matches them to the templates using the ngh data, and attaches listeners. Event replay records clicks that happen before that, through jsaction attributes, and replays them once the app is stable. Both are on with provideClientHydration. In my demo the paragraph and button were the same nodes after hydration, a different first element threw NG0500 in development, and a click made before hydration turned Likes zero into one after hydration."
