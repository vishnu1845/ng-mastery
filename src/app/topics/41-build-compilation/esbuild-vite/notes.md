## Definition

The **application builder** (`@angular/build:application`) is what runs behind `ng build` and `ng serve` since Angular 17. It uses two fast tools. **esbuild** compiles and [[bundle|bundles]] your code into files; in production a Rolldown pass then merges small [[chunk|chunks]] before minifying. **Vite** is the development server for `ng serve`: it serves the files esbuild built from memory, pre-bundles each [[npm|npm]] package once into `.angular/cache`, and pushes changes to the browser. The old webpack builder (`@angular-devkit/build-angular:browser`) still works but is not the default.

## Example

```json
"architect": {
  "build": {
    "builder": "@angular/build:application",
    "options": { "browser": "src/main.ts", "server": "src/main.server.ts", "outputMode": "server" }
  },
  "serve": { "builder": "@angular/build:dev-server" }
}
```

## Key points

- **Measured in the demo:**

  | Measured                               | Development (`ng serve`)                       | Production (`ng build`)                            |
  | -------------------------------------- | ---------------------------------------------- | -------------------------------------------------- |
  | Builders in this site's `angular.json` | `@angular/build:application` and `:dev-server` | the same                                           |
  | `<script src="/@vite/client">`         | yes                                            | no                                                 |
  | Where `@angular/core` came from        | `.angular/cache/…/vite/deps/@angular_core.js`  | inside the build's own chunks                      |
  | Chunk hashes                           | esbuild style, A–Z and 0–9                     | main: esbuild style; chunks: mixed case (Rolldown) |
  | JavaScript files on this page          | 36, of which 18 from Vite                      | 26, none from Vite                                 |

- **esbuild builds, Vite serves.** `ng build` never uses Vite. `ng serve` runs the same esbuild build and gives the files to Vite.
- **Pre-bundled packages:** Vite turns each npm package into one file once and caches it, so a code change rebuilds only your code. Delete `.angular/cache` if the dev server shows stale packages.
- **Chunk optimizer:** production builds with at least 3 lazy chunks run a Rolldown pass that merges tiny chunks. You can see it in the names: `chunk-DPvvS7bo.js` (mixed case) instead of esbuild's `chunk-4TMUFW7Q.js`.
- **Migration:** `ng update` offers to move old projects to the application builder. The main changes: `main` becomes `browser`, the output goes to `dist/<project>/browser`, and webpack-only options (custom webpack configs) stop working.
- **Why it matters:** builds are several times faster than webpack, and [[ssr|SSR]], [[prerendering|prerendering]] and the browser build come from one builder.

## Say it like this

"Since Angular 17, ng build and ng serve both run the application builder. It uses esbuild to compile and bundle, and in production a Rolldown step merges small chunks. For ng serve, the same esbuild output is served by Vite, which pre-bundles npm packages once and pushes updates to the browser. In the demo, the development page loaded the Vite client and 18 of its 36 scripts came from Vite, with Angular core from the Vite cache. The production page loaded 26 files and no Vite at all."
