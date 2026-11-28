## Definition

**`providers`** make a [[service|service]] visible to the [[component|component]], **its view and its [[content-projection|projected content]]**. **`viewProviders`** make it visible **only to the component and its own view**, so content projected in from outside can't see it.

## Example

```ts
@Component({
  selector: 'app-card',
  viewProviders: [{ provide: TONE, useValue: 'card' }],
  template: `
    <app-tone-reader />
    <!-- in the card's view: sees 'card' -->
    <ng-content />
  `,
})
export class Card {}

// <app-card><app-tone-reader /></app-card>  ← projected: does NOT see 'card'
```

## Key points

- **Measured in the demo** (the page provides `TONE = 'page'`):

  | The card uses   | Reader in the card's template | Reader projected from the page |
  | --------------- | ----------------------------- | ------------------------------ |
  | `providers`     | 'card'                        | **'card'**                     |
  | `viewProviders` | 'card'                        | **'page'**                     |

- **Why have it:** a reusable component can keep its internal services private, so they don't leak into whatever a user projects into it, and its children can't accidentally get them.
- **The component itself sees both:** in lesson 6, the child got its own `viewProviders` value with `self: true`.
- **`viewProviders` and `host` go together:** `inject(X, { host: true })` from inside a component's [[template|template]] only finds the host's `viewProviders` (measured in lesson 6).
- **Rarely needed in app code.** Most components use `providers`. Reach for `viewProviders` in libraries and UI kits, where content projection is common.

## Say it like this

"providers and viewProviders both give a component its own instances, the difference is who can see them. providers are visible to the component, its template, and any content projected into it. viewProviders are visible only to the component and its own template, so projected content doesn't get them. In my demo, a reader projected into the card got the card's value with providers, and the page's value with viewProviders. It's mostly used in reusable library components, to keep internal services private."
