## Definition

An **Angular [[library|library]]** is a package of [[component|components]], [[service|services]] and helpers that several apps can share. `ng g library ninja-ui` adds a library project to the workspace (`projects/ninja-ui/`), and `ng build ninja-ui` builds it with the **`@angular/build:library`** builder (new in v22.3, replacing ng-packagr) into the **Angular Package Format** (APF): ES modules, type definitions and partially compiled Angular code that any app's compiler can finish. The library's **public API** is one entry file, `public-api.ts`, named in the library's `package.json` `exports`: only what it exports can be imported. A **monorepo** keeps several apps and libraries in one repository, so they change together; the [[angular-cli|Angular CLI]] workspace is a small one, and tools like **Nx** add task caching, "affected" builds and module boundary rules for big ones.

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

  | Measured                                                   | Result                                                                                                                                                                                                                  |
  | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | The files it writes                                        | `projects/ninja-ui/`: `package.json`, `README.md`, 2 tsconfigs, `src/public-api.ts`, `src/lib/ninja-ui.ts` + spec · root: `angular.json`, `tsconfig.json` (no `ng-package.json`, no `tsconfig.lib.prod.json`)           |
  | `angular.json` → `projects["ninja-ui"]`                    | `projectType "library"`, prefix `"lib"`, builder `@angular/build:library`                                                                                                                                               |
  | The library's `package.json` `exports` and `public-api.ts` | `{".": "./src/public-api.ts"}` · `export * from './lib/ninja-ui';`                                                                                                                                                      |
  | The library's own `package.json`                           | `peerDependencies` `@angular/common` and `@angular/core` `^22.3.0` · no `dependencies` · `sideEffects: false`                                                                                                           |
  | The root `tsconfig.json` and `package.json` after it       | `paths: {"ninja-ui": ["./dist/ninja-ui"]}` · the root `package.json` is not changed (no ng-packagr to install)                                                                                                          |
  | The component, and the build configurations                | `class NinjaUi`, selector `lib-ninja-ui` · production: no `compilationMode`, so the builder uses `"partial"` · development: `"full"`                                                                                    |
  | A published library: `@angular/cdk/package.json`           | `type "module"`, `sideEffects false`, 28 entry points · `"./overlay"` → `types/overlay.d.ts` + `fesm2022/overlay.mjs` · peers `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/platform-browser`, `rxjs` |

- **Peer dependencies, not dependencies.** A library lists Angular as a `peerDependency`, so the app's own single copy is used. Two copies of `@angular/core` in one app break DI and [[change-detection|change detection]].
- **`compilationMode: "partial"`** (the builder's default, so production builds use it) publishes code that is compiled "halfway" (partial [[ivy|Ivy]]); the app's compiler links it for whatever Angular version the app uses, within the peer range. The development configuration uses `"full"`, which is only for packages that are never published.
- **`sideEffects: false`** tells the app's bundler that unused files of the library can be dropped. Keep it true only if a file does something on import.
- **The `paths` entry points at `dist/`**: in a CLI workspace an app uses the _built_ library, so build it first (`ng build ninja-ui --watch` while working). Nx maps to the source instead.
- **Secondary entry points** (like `@angular/cdk/overlay`) are separate small packages inside one library, so apps only pull what they import. With the new builder, `ng generate entry-point testing --project=ninja-ui` adds one (`ninja-ui/testing`).
- **Old libraries:** the `@angular/build:ng-packagr` builder still works but is deprecated and logs a warning. `ng update @angular/cli --name use-library-builder` moves a library to the new builder.
- **When to make a library:** code shared by two or more apps, or a design system. Inside one app, a feature folder is enough.
- **Monorepo tools:** the CLI workspace builds and tests each project on its own. Nx (and similar tools) add a project graph, build only what a change affects, cache task results, and can forbid imports between layers with a lint rule.

## Say it like this

**Q: What is an Angular library, and when do you use a monorepo?**

"A library is code that several apps share, created with ng generate library and built into the Angular Package Format. Angular itself goes in peerDependencies, so an app keeps only one copy. A monorepo keeps apps and libraries in one repository, so they change together, and tools like Nx add caching and build only what changed."
