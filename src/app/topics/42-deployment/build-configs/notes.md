## Definition

A **build configuration** is a named set of options in [[angular-json|`angular.json`]] (`production`, `development`, or your own like `staging`) that overrides the base `options` of a target. `ng build` uses `production` by default (since Angular 12) and `ng serve` uses `development`; pick another with `--configuration`. **Environment files** are plain [[typescript|TypeScript]] files with settings per environment. A configuration's **`fileReplacements`** swaps one file for another at build time, so the app always imports `environment.ts` and the build decides which content it gets.

## Example

```json
"configurations": {
  "production": { "outputHashing": "all", "budgets": [] },
  "development": {
    "optimization": false,
    "sourceMap": true,
    "fileReplacements": [
      { "replace": "src/environments/environment.ts", "with": "src/environments/environment.development.ts" }
    ]
  }
},
"defaultConfiguration": "production"
```

## Key points

- **Measured in the demo:** this site's real `angular.json`, and the environment file each build got.

  | Measured                                     | Development (`ng serve`)                                   | Production (`ng build`) |
  | -------------------------------------------- | ---------------------------------------------------------- | ----------------------- |
  | Default configuration                        | `ng serve` → development                                   | `ng build` → production |
  | `environment.name` in the running app        | `"development"`                                            | `"production"`          |
  | The other file's marker in the downloaded JS | not there                                                  | not there               |
  | What the configuration overrides             | optimization, sourceMap, extractLicenses, fileReplacements | outputHashing, budgets  |
  | `isDevMode()`                                | `true`                                                     | `false`                 |

- **Only one file ships.** `fileReplacements` swaps the file before bundling, so the other environment's values are not in the [[bundle|bundle]] at all.
- **Production is the default, not something you add.** Options the configuration does not set come from `options`, then from the builder's defaults (`optimization: true`, `sourceMap: false`, `outputHashing: "none"`).
- **Environment files are not secret.** Everything in them ends up in JavaScript anyone can read. Never put API keys or passwords there.
- **Changing an environment value means a new build.** For values that differ per server, use [[runtime-config|runtime config]] (next lesson) instead.
- `ng generate environments` creates the files and the `fileReplacements` entry. Combine configurations with commas: `ng build --configuration production,staging` (later ones win).
- Restart `ng serve` after changing `angular.json`: the dev server reads it only once.

## Say it like this

"A build configuration is a named set of overrides in angular.json. ng build uses production by default and ng serve uses development. Environment files hold settings per environment, and fileReplacements swaps environment.ts for another file at build time, so the app always imports the same path. In the demo, the development build had the development values and the production build had the production values, and each build's JavaScript held only its own file's marker, because the other file was swapped out before bundling."
