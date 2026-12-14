## Definition

A **source map** connects bundled code back to your original files, so the browser dev tools show your [[typescript|TypeScript]], with your line numbers and breakpoints, instead of the [[bundle|bundle]]. A bundle ends with a `//# sourceMappingURL=` comment that points to its map. **[[hmr|HMR]] (hot module replacement)** is how `ng serve` applies your changes: when you save a [[component|component]]'s [[template|template]] or styles, it sends the new version to the running page and swaps it in place, so the page does not reload and component state survives. Both are development tools: `sourceMap` is on in the development configuration and off in production.

## Example

```json
"development": { "optimization": false, "sourceMap": true },
"production": { "outputHashing": "all" }
```

```json
// only when you need maps in production (for an error tracker): keep them off the server
"sourceMap": { "scripts": true, "styles": false, "hidden": true }
```

## Key points

- **Measured in the demo:**

  | Measured                              | Development                                           | Production        |
  | ------------------------------------- | ----------------------------------------------------- | ----------------- |
  | `sourceMap` in `angular.json`         | `true`                                                | not set (`false`) |
  | End of the main script                | `//# sourceMappingURL=data:…` (inline)                | nothing           |
  | `main….js.map` on the server          | 200                                                   | 404               |
  | `HmrCounter`'s chunk map              | 3 original files, `hmr-counter.ts` with its full text | no map            |
  | HMR wired into the compiled component | yes, it listens for `angular:component-update`        | no                |
  | `ng.getComponent` (debugging global)  | a function                                            | `undefined`       |

- **Inline maps contain your source code.** In development the map is inside each file and includes the text of every original file (`sourcesContent`). Never deploy them to a public server unless you are fine with people reading your source.
- **Hidden source maps** (`"hidden": true`) make the `.map` files but leave out the `sourceMappingURL` comment. Upload the maps to your error tracker (Sentry and similar) and keep them off the public server.
- **Component HMR** is on by default with `ng serve`, for templates and for styles. Changing the class (TypeScript code) still reloads the whole page. Turn HMR off with `ng serve --no-hmr`; then every save reloads the page (live reload).
- **Try it:** run `ng serve`, click the push-ups counter a few times, edit the template in `hmr-counter.ts` and save. The new text appears and the count stays.
- HMR makes every [[defer-block|`@defer`]] dependency eager on `ng serve`, so measure `@defer` in a production build.
- The `ng` global (`ng.getComponent(element)`, `ng.applyChanges`) exists only in development builds, like the dev-mode checks.

## Say it like this

"Source maps link the bundled code back to my original files, so dev tools show my TypeScript and my breakpoints work. HMR is how ng serve swaps a changed template or style into the running page without a reload, so component state survives. Both are for development. In the demo, the development main script ended with an inline source map that held the full text of my files, and the component listened for HMR updates. The production build had no map at all, and the map URL returned 404."
