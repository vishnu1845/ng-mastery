## Definition

**`withComponentInputBinding()`** lets the router set a routed [[component|component]]'s **[[input|`input()`]]s** from the [[route|route]]: **[[route-param|path params]], [[query-param|query params]], static `data` and resolved data**, matched **by name**. The component then needs no [[activated-route|`ActivatedRoute`]], the values update when the URL changes, and the component is easy to reuse and test, because it just has inputs.

## Example

```ts
// app.config.ts
provideRouter(routes, withComponentInputBinding());

// { path: 'products/:id', component: ProductView, data: { heading: 'Product details' } }
export class ProductView {
  readonly id = input(0, { transform: numberAttribute }); // :id
  readonly tab = input('details'); // ?tab=
  readonly heading = input<string>(); // data
}
```

## Key points

- **Measured in the demo:**

  | URL                      | `id` (numberAttribute) | `tab`         | `heading`         | `color` (default `'blue'`, not in the route) |
  | ------------------------ | ---------------------- | ------------- | ----------------- | -------------------------------------------- |
  | `products/2`             | 2                      | **undefined** | "Product details" | **undefined**                                |
  | `products/2?tab=reviews` | 2                      | "reviews"     | "Product details" | undefined                                    |
  | `products/abc`           | **NaN**                | undefined     | "Product details" | undefined                                    |

- **The default value is lost.** `tab` defaults to `'details'` and `color` to `'blue'`, but the router set both to `undefined`: by default it sets **every** input it finds no value for, so a removed query param can't leave an old value behind. Use a `transform` that falls back (`value ?? 'details'`), or the option below.
- **Measured in test apps** (a page with inputs `id` and `tab`, both defaulting to `'none'`):

  | Setup                                            | URL                        | Inputs                            |
  | ------------------------------------------------ | -------------------------- | --------------------------------- |
  | no `withComponentInputBinding()`                 | `/items/7?tab=specs`       | `"none"`, `"none"`: nothing bound |
  | `withComponentInputBinding()`                    | `/items/7?tab=specs`       | `"7"`, `"specs"`                  |
  | route `data: { tab: 'from data' }`               | `/items/7?tab=specs&id=99` | `"7"`, `"from data"`              |
  | `{ queryParams: false }`                         | `/items/7?tab=specs`       | `"7"`, `undefined`                |
  | `{ unmatchedInputBehavior: 'undefinedIfStale' }` | `/items/7`                 | `"7"`, `"none"` (default kept)    |

- **Same name in several places? The order is:** query params < path params < data < resolved data. The path's `id=7` beat `?id=99`, and data beat `?tab=specs`.
- **Only the routed component gets them**, not its children. Pass values down as normal inputs.
- **Watch the names:** with params inheritance (lesson "Params inheritance"), inputs can also be filled from **parent** routes' params and data.

## Say it like this

"withComponentInputBinding lets the router set a routed component's inputs from path params, query params, route data and resolvers, matched by name. So the component has no ActivatedRoute, and the values update when the URL changes. Two things I measured: an input with no matching value was set to undefined, so my default 'details' was lost; I use a transform with a fallback, or undefinedIfStale. And for the same name, path params beat query params and data beats both. A numberAttribute transform turned 'abc' into NaN."
