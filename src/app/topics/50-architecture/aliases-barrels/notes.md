## Definition

A **path alias** is a short import name for a folder, set in `tsconfig.json` → `compilerOptions.paths`: `import { ThemeStore } from '@core/theme/theme-store'` instead of `'../../../core/theme/theme-store'`. A **barrel file** is an `index.ts` that re-exports a folder's files, so one import path serves the whole folder: `import { misoPrice } from './menu'`. Both make imports shorter and let you move files without touching every import. Barrels have costs, though: importing one name **runs the top-level code of every file** the barrel re-exports, and barrels make **circular imports** easy.

## Example

```json
// tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@core/*": ["./src/app/core/*"],
      "@shared/*": ["./src/app/shared/*"]
    }
  }
}
```

```ts
// menu/index.ts: the barrel
export * from './price';
export * from './kitchen'; // its top-level code runs for anyone who imports './menu'
export * from './specials';

// two ways to import the same constant
import { misoPrice } from './menu'; // runs price.ts AND kitchen.ts
import { misoPrice } from './menu/price'; // runs price.ts only
```

## Key points

- **Measured in the demo:**

  | Measured                                                                                    | Result                                                                                                      |
  | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
  | `import { misoPrice } from './menu/price'` in a fresh page                                  | 980 · files that ran: `price.ts`                                                                            |
  | `import { misoPrice } from './menu'` (the barrel)                                           | 980 · files that ran: `price.ts`, `kitchen.ts`                                                              |
  | Through the barrel: `misoLabel` used, `secretRecipe()` and `openKitchen()` not              | dev and production builds: `misoLabel` kept · `secretRecipe` dropped · `openKitchen` dropped                |
  | `ThemeStore` from `'@core/theme/theme-store'` and from `'../../../core/theme/theme-store'`  | the same class: `true` (one file, one module)                                                               |
  | `cycle/broth.ts` imports `brothBase` from its own barrel, which re-exports `broth.ts` first | dev: `NaN` (`brothBase` was still `undefined` when `broth.ts` ran) · production: `900` · no error in either |

- **Tree-shaking still works with barrels** for code that does nothing on load: the unused `secretRecipe()` was dropped, and so was `openKitchen()`. But `kitchen.ts`'s top-level statement ran, because the bundler must keep code that does something when the file loads.
- **The cost grows with the app:** a `shared/index.ts` that re-exports 200 files makes every import of one button load (or at least parse) the module graph of all 200 in dev servers, tests and [[ssr|SSR]], where nothing is tree-shaken. Keep barrels small, one per feature's [[public-api|public API]], and import inside a feature by direct path.
- **Circular imports through barrels** are the classic trap: a file imports its own folder's `index.ts`, which needs that file first. Here the same code gave `NaN` in the dev build and `900` in production, because the two builds ordered the modules differently: a cycle makes your result depend on the bundler. In other setups you get "Cannot access … before initialization" or `undefined`. Rule: inside a folder, never import from its own barrel.
- **Aliases are only names.** `@core/x` and `../../../core/x` are the same module and the same class. [[typescript|TypeScript]] and the [[angular-cli|Angular CLI]]'s build read `paths` directly; [[vitest|Vitest]] or Jest need the same mapping.
- **Library entry points are barrels on purpose:** `public-api.ts` is the one file a [[library|library]] exports, so its users can't reach into private files (see the libraries lesson).

## Say it like this

"A path alias in tsconfig paths gives a folder a short import name, like at-core, and a barrel is an index.ts that re-exports a folder. Both shorten imports, but importing one name from a barrel runs the top-level code of every file behind it, and barrels make circular imports very easy to create by accident. Tree-shaking still drops unused functions. In the demo, the barrel ran kitchen.ts too, and a file importing its own barrel got NaN in development but 900 in production."
