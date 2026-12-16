## Definition

Angular has a **tree of [[injector|injectors]]**, not one. **[[element-injector|Element injectors]]** belong to [[component|components]] and [[directive|directives]] (their `providers`). **[[environment-injector|Environment injectors]]** belong to the app: the root injector, one per [[lazy-loading|lazy-loaded]] route, and the platform above them. To resolve a dependency, Angular starts at the element that asks and **walks up**; the **first injector with a [[provider|provider]] answers**.

## Example

```ts
export const THEME = new InjectionToken<string>('THEME', {
  providedIn: 'root',
  factory: () => 'root default', // the environment side's answer
});

@Component({
  selector: 'app-card',
  providers: [{ provide: THEME, useValue: 'card' }], // an element injector
  template: '<ng-content />',
})
export class Card {}

@Component({ selector: 'app-theme-widget', template: '{{ theme }}' })
export class ThemeWidget {
  protected readonly theme = inject(THEME); // the nearest provider wins
}
```

## Key points

- **Measured in the demo:**

  | Widget sits in                                            | It got             | Why                                                                |
  | --------------------------------------------------------- | ------------------ | ------------------------------------------------------------------ |
  | the page                                                  | **'root default'** | No element on the way up provides THEME, so the root injector does |
  | the panel                                                 | **'panel'**        | The panel is the nearest provider                                  |
  | the card                                                  | **'card'**         | The card is nearer than the panel                                  |
  | the card, after "the card provides THEME" is switched off | **'panel'**        | The lookup walks past the card to the panel                        |

- **The order of the walk:** the element itself → its parent elements, up to the root component → the environment injectors (a lazy route's, then root, then platform) → the null injector, which throws [NG0201](/errors/ng0201).
- **Element vs environment:** element injectors are created and destroyed with their component, so their [[service|services]] are too. Environment injectors live as long as the app (root) or the loaded route.
- **Projected content** (`<app-card><app-widget /></app-card>`) is a child of the card for DI too: the widget saw the card's `providers` (lesson 7 shows the exception, `viewProviders`).
- **The two sides in code:** `inject(Injector)` in a component gives its element injector; `inject(EnvironmentInjector)` gives the nearest environment one.

## Say it like this

**Q: How does Angular's injector hierarchy work?**

"Angular has a tree of injectors. Components and directives have element injectors, and above them sit the environment injectors: one for each lazy route, the root and the platform. inject() starts at the current element and walks up, and the first provider it finds wins. If none is found, it throws NG0201."
