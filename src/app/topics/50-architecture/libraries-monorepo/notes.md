## Definition

An **Angular [[library|library]]** is a package of [[component|components]], [[service|services]] and helpers that several apps can share. `ng g library ninja-ui` adds a library project to the workspace (`projects/ninja-ui/`), and `ng build ninja-ui` builds it with **ng-packagr** into the **Angular Package Format** (APF): ES modules, type definitions and partially compiled Angular code that any app's compiler can finish. The library's **public API** is one entry file, `public-api.ts`: only what it exports can be imported. A **monorepo** keeps several apps and libraries in one repository, so they change together; the [[angular-cli|Angular CLI]] workspace is a small one, and tools like **Nx** add task caching, "affected" builds and module boundary rules for big ones.

## Example

```bash
ng g library ninja-ui     # projects/ninja-ui/
ng build ninja-ui         # → dist/ninja-ui (an npm-ready package)
```

```ts
// projects/ninja-ui/src/public-api.ts: everything the library offers
export * from './lib/ninja-ui';
export * from './lib/ninja-button';
// internal helpers are simply not exported
```

```ts
// in an app of the same workspace: tsconfig.json "paths" maps the name to dist/
import { NinjaButton } from 'ninja-ui';
```

## Key points

- **Measured in the demo** (the real `ng g library ninja-ui`, run during this site's build):

  | Measured                                             | Result                                                                                                                                                                                                                  |
  | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | The files it writes                                  | `projects/ninja-ui/`: `ng-package.json`, `package.json`, `README.md`, 3 tsconfigs, `src/public-api.ts`, `src/lib/ninja-ui.ts` + spec · root: `angular.json`, `package.json`, `tsconfig.json`                            |
  | `angular.json` → `projects["ninja-ui"]`              | `projectType "library"`, prefix `"lib"`, builder `@angular/build:ng-packagr`                                                                                                                                            |
  | `ng-package.json` and `public-api.ts`                | `dest "../../dist/ninja-ui"`, `entryFile "src/public-api.ts"` · `export * from './lib/ninja-ui';`                                                                                                                       |
  | The library's own `package.json`                     | `peerDependencies` `@angular/common` and `@angular/core` `^22.2.0` · `dependencies` `tslib` · `sideEffects: false`                                                                                                      |
  | The root `tsconfig.json` and `package.json` after it | `paths: {"ninja-ui": ["./dist/ninja-ui"]}` · `ng-packagr` `^22.2.0` added to devDependencies                                                                                                                            |
  | The component, and `tsconfig.lib.prod.json`          | `class NinjaUi`, selector `lib-ninja-ui` · `compilationMode "partial"`                                                                                                                                                  |
  | A published library: `@angular/cdk/package.json`     | `type "module"`, `sideEffects false`, 28 entry points · `"./overlay"` → `types/overlay.d.ts` + `fesm2022/overlay.mjs` · peers `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/platform-browser`, `rxjs` |

- **Peer dependencies, not dependencies.** A library lists Angular as a `peerDependency`, so the app's own single copy is used. Two copies of `@angular/core` in one app break DI and [[change-detection|change detection]].
- **`compilationMode: "partial"`** publishes code that is compiled "halfway" (partial [[ivy|Ivy]]); the app's compiler links it for whatever Angular version the app uses, within the peer range.
- **`sideEffects: false`** tells the app's bundler that unused files of the library can be dropped. Keep it true only if a file does something on import.
- **The `paths` entry points at `dist/`**: in a CLI workspace an app uses the _built_ library, so build it first (`ng build ninja-ui --watch` while working). Nx maps to the source instead.
- **Secondary entry points** (like `@angular/cdk/overlay`) are separate small packages inside one library, each with its own `ng-package.json`, so apps only pull what they import.
- **When to make a library:** code shared by two or more apps, or a design system. Inside one app, a feature folder is enough.
- **Monorepo tools:** the CLI workspace builds and tests each project on its own. Nx (and similar tools) add a project graph, build only what a change affects, cache task results, and can forbid imports between layers with a lint rule.

## Say it like this

"An Angular library is shared code, generated with ng g library and built with ng-packagr into the Angular Package Format. Its public API is one public-api file, and only what it exports can be imported. Angular goes in peerDependencies so apps keep one copy, and it's compiled in partial mode so any compatible app can link it. A monorepo keeps apps and libraries together, and Nx adds caching and affected builds. In the demo, the generator mapped ninja-ui to dist in tsconfig paths."
