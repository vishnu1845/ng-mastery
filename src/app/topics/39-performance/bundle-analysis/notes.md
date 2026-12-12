## Definition

The **[[bundle|bundle]]** is the JavaScript and CSS the browser downloads. The **initial bundle** (`main.js`, its imports and the global styles) must load before the app can start, so its size slows the first page. **Lazy [[chunk|chunks]]** load later, when a [[route|route]], a `@defer` block or an `import()` needs them. **[[bundle-budget|Budgets]]** in [[angular-json|`angular.json`]] make `ng build` warn or fail when a bundle grows past a limit. **[[tree-shaking|Tree shaking]]** removes code that nothing imports. To see what is inside a bundle, run `ng build --stats-json` and open the stats file in an analyzer such as esbuild's.

## Example

```json
"configurations": {
  "production": {
    "budgets": [
      { "type": "initial", "maximumWarning": "550kB", "maximumError": "1MB" },
      { "type": "anyComponentStyle", "maximumWarning": "4kB", "maximumError": "8kB" }
    ]
  }
}
```

## Key points

- **Measured in the demo** (on the files this page really downloaded):

  | What                                                                                                | Result                                                                 |
  | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
  | `fetch('/code/angular.json')`: this site's budgets                                                  | initial: warning at 550kB, error at 1MB · anyComponentStyle: 4kB / 8kB |
  | `await import('./sales-report')`, the first time                                                    | **2 new JavaScript files** downloaded (`chunk-….js`)                   |
  | The same `import()` again                                                                           | **0 new files**: a module loads once                                   |
  | `CsvExporter`: `providedIn: 'root'`, no file imports it                                             | in the downloaded code: **false**                                      |
  | `PdfExporter`: in `providers: [PdfExporter]`, never injected                                        | in the downloaded code: **true**                                       |
  | `XlsxExporter`: `providedIn: 'root'`, never injected, but its file is imported for `EXPORT_FORMATS` | in the downloaded code: **true**                                       |

- **This site's own build** reports an initial total of about **530 kB raw** (about 150 kB after compression), just under its 550 kB warning.
- **What `providedIn: 'root'` really buys** (measured): a [[service|service]] that only its users import disappears when nobody uses it. A class listed in a `providers` array always ships, because the array imports it. But a never-injected `providedIn: 'root'` class still ships when its file is imported for something else: the bundler keeps the class because of its static Angular fields. Keep services in their own files.
- **Make the initial bundle smaller:** [[lazy-loading|lazy load]] routes (`loadComponent`, `loadChildren`), wrap heavy parts of a page in [[defer-block|`@defer`]], import big libraries with `import()` where they are used, and prefer small libraries (`date-fns` over `moment`, one `lodash-es` function over all of `lodash`).
- **Read a build:** the `ng build` table lists initial and lazy files with raw and transfer (compressed) sizes. Budgets measure the **raw** size.
- **Analyze it:** `ng build --stats-json` writes `dist/<app>/stats.json`. Drop it on esbuild's bundle analyzer to see which package fills each file.
- **Development builds** are not minified and not budget-checked, so only production sizes matter.

## Say it like this

"I keep the initial bundle small and let the rest load lazily: lazy routes, defer blocks and dynamic imports. Budgets in angular.json make the build warn or fail when a bundle grows, and stats-json with an analyzer shows what is inside. In my demo a dynamic import downloaded two new chunks once and nothing the second time. A providedIn root service that nothing imported was not in the bundle, a class in a providers array was, and so was a root service whose file was imported for a constant."
