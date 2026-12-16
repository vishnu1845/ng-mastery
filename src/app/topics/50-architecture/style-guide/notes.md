## Definition

The **Angular style guide** (angular.dev/style-guide) is the team's shared set of rules for names, files and code. Since v20 it drops the type suffixes: a [[component|component]] class is `OrderCard` in `order-card.ts`, not `OrderCardComponent` in `order-card.component.ts`. Services lose `Service`, [[directive|directives]] lose `Directive`; [[pipe|pipes]], [[route-guard|guards]] and [[interceptor|interceptors]] keep a dash suffix (`price-pipe.ts`, `auth-guard.ts`). The CLI's **schematics** (the generators behind `ng generate`) follow the guide, so the fastest way to see today's rules is to read what they write. Other rules: one concept per file, `inject()` instead of constructor parameters, `protected` for [[template|template]]-only members, and keep logic out of templates.

## Example

```ts
// ng g component order-card → src/app/order-card/order-card.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-order-card',
  imports: [],
  templateUrl: './order-card.html',
  styleUrl: './order-card.css',
})
export class OrderCard {}
```

```ts
// ng g service cart → src/app/cart.ts
import { Service } from '@angular/core';

@Service()
export class Cart {}
```

```bash
# The old names, on request or for a whole project
ng g component menu-card --type=component    # menu-card.component.ts, MenuCardComponent
ng new shop --file-name-style-guide=2016      # app.component.ts, and suffixes by default
```

## Key points

- **Measured in the demo** (the real schematics of the installed CLI, run during the build):

  | Measured                                                                                                 | Result                                                                                                                                                   |
  | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `ng g component order-card`                                                                              | `order-card.ts/.html/.css/.spec.ts`, `class OrderCard`                                                                                                   |
  | `ng g component menu-card --type=component`                                                              | `menu-card.component.ts` and friends, `class MenuCardComponent`                                                                                          |
  | `ng g service cart`, then with `--injectable`                                                            | `@Service()` · `@Injectable({ providedIn: 'root' })`                                                                                                     |
  | `ng g pipe` · `guard` · `interceptor` · `directive`                                                      | `price-pipe.ts` `class PricePipe` · `auth-guard.ts` `const authGuard` · `auth-interceptor.ts` `const authInterceptor` · `highlight.ts` `class Highlight` |
  | `ng new` (2025 style) vs `--file-name-style-guide=2016`                                                  | `app.ts`, `app.html` and no schematics defaults · `app.component.ts` and `type`/`typeSeparator: '.'` defaults in `angular.json`                          |
  | The `@Component` options the generator writes                                                            | `imports`, `selector`, `styleUrl`, `templateUrl` · no `standalone`, no `changeDetection`                                                                 |
  | No `changeDetection` vs `ChangeDetectionStrategy.Eager`, 3 passes from an Eager parent, inputs unchanged | rendered 1 time · 3 times                                                                                                                                |
  | `inject(Cart)` with `@Service()`, `Wallet` with `@Service({ autoProvided: false })`                      | found, one instance for the app · dev: NG0201: No provider found for `_Wallet` · production: `NG0201`                                                    |

- **v22 defaults the generator relies on:** components are standalone, and a component with no `changeDetection` is [[onpush|`OnPush`]] (the old default is now called [[eager-change-detection|`ChangeDetectionStrategy.Eager`]]). That is why the generated file has neither line.
- **`@Service()`** is the v22 [[decorator|decorator]] for app [[service|services]]: provided in root by default, and `@Service({ autoProvided: false })` makes you list it in `providers`. `@Injectable({ providedIn: 'root' })` still works (`ng g service --injectable`).
- **Names:** files in kebab-case (`order-card.ts`), classes in PascalCase (`OrderCard`), element names with the app prefix (`app-order-card`), event handlers named for what they do (`saveOrder()`, not `onClick()`), outputs without an `on` prefix.
- **Old projects keep their names.** The 2016 defaults in [[angular-json|`angular.json`]] (`type` and `addTypeToClassName: false` for components, directives and services, `typeSeparator: '.'` for the rest) make the generator write suffixes again, so new files match the old ones. Don't rename a whole codebase just for the style.
- **Interview angle:** the style guide is a recommendation, not a compiler rule; [[eslint|ESLint]] (angular-eslint) enforces the parts a team cares about.

## Say it like this

"The Angular style guide is the shared rulebook for names and files. Since v20 it drops the type suffixes, so a component is OrderCard in order-card.ts, while pipes and guards keep a dash suffix. The ng generate schematics follow it, and old projects can keep their names with the 2016 setting. In the demo, the real generator wrote no standalone and no changeDetection line, because both are the default now, and its new service used the Service decorator, which is provided in root."
