## Definition

From v16 to v22 Angular changed more than in the five years before. In short: **[[signal|signals]]** (v16), **built-in [[control-flow|control flow]]** and [[defer-block|`@defer`]] (v17), `@let` and a [[zoneless|zoneless]] preview (v18), **standalone by default** (v19), stable signal APIs and **zoneless** (v20), zoneless by default (v21) and **[[onpush|OnPush]] by default** (v22). Each API's status is written in its type definitions: `@publicApi 20.0` means stable since 20.0, plus `@developerPreview`, `@experimental` and `@deprecated` tags.

## Example

```ts
// One component, written the v22 way: every line below is a feature from v16 to v22
@Component({
  selector: 'app-bill',
  // no standalone flag (v19), no changeDetection line: OnPush is the default (v22)
  template: `
    @let total = price() * bowls();
    <!-- v18 -->
    @if (bowls() > 0) {
      <!-- v17 -->
      <p>{{ bowls() }} bowls = {{ total }} yen</p>
    }
  `,
})
export class Bill {
  readonly price = input(980); // input() stable in v19
  readonly bowls = model(1); // model() stable in v19
  readonly paid = output<number>(); // output() stable in v19
  readonly cart = inject(Cart); // a @Service() (v22)
}
```

## Key points

- **Measured in the demo** (this Angular 22.3.3 app, and the tags in the installed type definitions):

| Version | Tried here                                                         | Result                                                                                              |
| ------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| v16     | `signal(2)`, `computed(() => n() * 2)`, `n.set(5)`                 | `10`                                                                                                |
| v17     | `@for … @empty` with 2 dishes, then none                           | `Miso ramen, Gyoza → Sold out`                                                                      |
| v18     | `@let total = price * bowls`                                       | `3 bowls = 2940 yen`                                                                                |
| v19     | `reflectComponentType(X).isStandalone`, no flag written            | `true`                                                                                              |
| v19     | `output`, `model`, `viewChild`, `takeUntilDestroyed` docs          | stable since 19.0                                                                                   |
| v20     | `effect`, `linkedSignal` docs · `NgIf`, `NgForOf`, `NgSwitch` docs | stable since 20.0 · deprecated since 20.0                                                           |
| v20.2   | `provideZonelessChangeDetection` docs                              | stable since 20.2                                                                                   |
| v21     | Zone.js on this page · `NgZone.isInAngularZone()`                  | no · `false`                                                                                        |
| v22     | field set to 2, parent view refreshed: no line vs `Eager`          | screen `1` (OnPush) · screen `2`                                                                    |
| v22     | `ChangeDetectionStrategy` values                                   | OnPush 0, Eager 1, Default 1 (Default is the deprecated name of Eager)                              |
| v22     | `resource`, `rxResource`, `httpResource`, `form` docs              | stable since 22.0                                                                                   |
| v22     | `withIncrementalHydration` docs                                    | stable since 20.0, deprecated: incremental hydration is on by default with `provideClientHydration` |
| v22.3   | `withViewTransitions`, `withErrorBoundaries` docs                  | stable since 22.3 · developer preview since 22.3                                                    |

- **The release cycle changed in v22:** one major a year (it was two), each supported for 24 months. Today (December 2026) v16 to v20 are out of support; v21 has [[lts|LTS]] until June 2027.
- **Minors add features too.** Angular 22.3 made `withViewTransitions()` stable and added router error boundaries (developer preview), `http.query()` for the HTTP `QUERY` method, `++`/`--` in event bindings and a new library builder that replaces ng-packagr.
- **Feature stages:** experimental → [[developer-preview|developer preview]] → stable. Only stable APIs follow the [[deprecation]] rules (deprecated for at least two majors before removal).
- **Defaults moved, the old ways still compile:** `standalone: false`, [[eager-change-detection|`ChangeDetectionStrategy.Eager`]], `*ngIf` and `provideZoneChangeDetection()` all still work in v22. That is why old apps can upgrade step by step.
- **Interview favourites:** "What changed in v17?" (control flow, `@defer`, the [[esbuild|esbuild]] builder), "Why signals?" (fine-grained updates without [[zone-js|Zone.js]]), "What is the default [[change-detection|change detection]] in v22?" (OnPush).
- The one-line history per version, with release and support dates, is in the [release cycle lesson](/introduction/release-cycle).

## Say it like this

**Q: What are the biggest changes from Angular 16 to 22?**

"16 brought signals, 17 the built-in control flow and @defer, and 19 made components standalone by default. 20 made the signal APIs and zoneless stable, and 21 made zoneless the default. 22 made OnPush the default and stabilised httpResource and Signal Forms. So modern Angular is signal-first."
