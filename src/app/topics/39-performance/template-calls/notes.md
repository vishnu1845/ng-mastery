## Definition

A **method call in a [[template|template]]** (`{{ priceWithTax(product.price) }}`) runs on **every [[change-detection|change detection]] pass** that checks the [[component|component]], even when nothing it uses has changed. Angular can't know the result is the same, so it has to call it again. A [[pure-pipe|pure pipe]] runs again only when its input changes, and a [[computed|`computed()`]] [[signal|signal]] runs again only when a signal it reads changes. Both cache the result, so they cost nothing on the other passes.

## Example

<!-- prettier-ignore -->
```html
<!-- runs on every pass -->
<td>{{ priceWithTax(product.price) }}</td>

<!-- runs when product.price changes -->
<td>{{ product.price | withTax }}</td>

<!-- runs when products() changes -->
@for (price of prices(); track $index) {
  <td>{{ price }}</td>
}
```

## Key points

- **Measured in the demo** (5 products, then 10 passes where only an unrelated `likes` signal changed):

  | What                                                       | Result                                                     |
  | ---------------------------------------------------------- | ---------------------------------------------------------- |
  | Method vs pure pipe vs `computed()`                        | method **50 calls** · pure pipe **0** · `computed()` **0** |
  | The same with an impure pipe (`pure: false`)               | **50 calls**                                               |
  | Method calls in an OnPush child whose inputs didn't change | **0 calls**: Angular skipped the child                     |
  | The same child with `ChangeDetectionStrategy.Eager`        | **50 calls**                                               |
  | `cart \| total`, then `cart().push(Monitor)`               | still **$74.00**: the pipe didn't run (same array)         |
  | then `cart.set([...cart(), Headset])`                      | **$342.00**                                                |

- **A cheap method is fine.** `{{ user.name.toUpperCase() }}` costs nothing. The problem is a slow method (sorting, filtering, formatting a big list) or a method that creates a new object or array each time.
- **Pure [[pipe|pipes]] are [[memoization|memoized]] by reference:** a new value or a new array runs them, a change inside the same array does not (measured: the stale total). Change data [[immutability|immutably]], with a new array or object.
- **Impure pipes** run on every pass, just like a method. `async`, `json` and `keyvalue` are impure on purpose.
- **[[onpush|OnPush]] (the default in v22) limits the damage:** a component is checked only when its inputs, its signals or its events changed. A method call inside it runs far less often (measured: 0 calls in 10 passes of the parent).
- **The modern answer:** derive values with `computed()` in the class, and read them in the template. It is cached, typed, and reads like a field.

## Say it like this

"A method call in a template runs on every change detection pass of that component, because Angular can't know the result is the same. A pure pipe runs only when its input changes, and computed only when its signals change. In my demo, ten passes where only a like counter changed gave fifty method calls, zero pure pipe calls and zero computed runs. With OnPush the child wasn't even checked. One gotcha: pushing into the same array didn't update the pure pipe's total."
