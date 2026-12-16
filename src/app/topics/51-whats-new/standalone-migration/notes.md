## Definition

`ng generate @angular/core:standalone` moves an [[ngmodule|NgModule]] app to [[standalone-component|standalone components]] in **three runs**, one per mode: **convert-to-standalone** (every declared [[component|component]], [[directive|directive]] and [[pipe|pipe]] becomes standalone and imports what its [[template|template]] uses), **prune-ng-modules** (deletes modules that are now empty), and **standalone-bootstrap** (replaces `bootstrapModule(AppModule)` with `bootstrapApplication(App, …)`). We build and test after each run.

## Example

```bash
ng generate @angular/core:standalone --mode=convert-to-standalone --path=./
ng build && ng test
ng generate @angular/core:standalone --mode=prune-ng-modules --path=./
ng build && ng test
ng generate @angular/core:standalone --mode=standalone-bootstrap --path=./
ng build && ng test   # then clean up main.ts by hand
```

```ts
// main.ts after step 3 (the migration's real output for the demo app)
import { platformBrowser, bootstrapApplication } from '@angular/platform-browser';
import { AppModule } from './app/app-module';
import { App } from './app/app';
import { importProvidersFrom } from '@angular/core';

bootstrapApplication(App, {
  providers: [importProvidersFrom(BrowserModule)], // BrowserModule is not imported!
});
```

## Key points

- **Measured in the demo** (the real migration from `@angular/core` 22.2.3 on a small app: `AppModule` declares `App` and `MenuList`, bootstraps `App`):

| Step                       | Files it changed                                       | Result                                                                                                                 |
| -------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| 1. `convert-to-standalone` | `app/app-module.ts`, `app/menu-list.ts`                | `MenuList` loses `standalone: false` and gets `imports: [NgFor]`; `AppModule` now `imports: [BrowserModule, MenuList]` |
| 1, the bootstrapped `App`  | not touched                                            | still `standalone: false` (step 3 handles it)                                                                          |
| 2. `prune-ng-modules`      | none                                                   | `AppModule` is not empty (it bootstraps `App`), so it stays                                                            |
| 3. `standalone-bootstrap`  | `main.ts`, `app/app.ts`, `app/app-module.ts` (deleted) | `bootstrapApplication(App, { providers: [importProvidersFrom(BrowserModule)] })`; `App` gets `imports: [MenuList]`     |
| 3, imports in `main.ts`    |                                                        | `BrowserModule` used but not imported; `platformBrowser` and `AppModule` imported but unused                           |
| 3, printed while running   |                                                        | 2 lines: "Failed reference lookup for node BrowserModule …" and "… AppModule …"                                        |

- **Read what it prints, then build.** The migration says itself: "verify manually that your application builds". In the demo the new `main.ts` did not compile until `BrowserModule` was imported (or, better, the `importProvidersFrom(BrowserModule)` line was deleted: `bootstrapApplication` already gives what `BrowserModule` gave).
- **Clean up by hand after step 3:** turn `importProvidersFrom(SomeModule.forRoot())` into the `provideX()` functions (`provideRouter`, `provideHttpClient`, `provideAnimationsAsync`…) and move them to `app.config.ts`.
- **Why three runs:** each one leaves a working app. A big team can stop after step 1 (standalone components still inside modules is fine) and finish later.
- **`--path`** limits a run to one folder, so a large app can move feature by feature.
- **In v19+ the flag is the other way round:** components are standalone unless they say `standalone: false`, so "converting" mostly means removing that line and adding `imports`.
- **Tests too:** the migration also moves components from `declarations` to `imports` in `TestBed.configureTestingModule()`.

## Say it like this

"The standalone migration runs in three modes. First convert-to-standalone makes every declared component, directive and pipe standalone and adds the imports its template needs. Then prune-ng-modules deletes modules that became empty, and standalone-bootstrap switches main.ts to bootstrapApplication. I build and test after each run, and afterwards I move providers into app.config by hand. In the demo, step one skipped the bootstrapped App, step two changed nothing, and step three's main.ts used BrowserModule without importing it, so the build would fail."
