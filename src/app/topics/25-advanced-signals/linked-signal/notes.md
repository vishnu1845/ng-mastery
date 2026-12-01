## Definition

**`linkedSignal()`** is a **writable** [[signal|signal]] whose value is **derived from other signals**, like a [[computed|`computed()`]]. The user (or your code) can `set()` it, but when its source changes, it **resets** to a newly computed value. Use it for "a default that the user can override", like a selected option that depends on a list.

## Example

```ts
export class Checkout {
  readonly country = signal<Country>('India');
  readonly options = computed(() => SHIPPING[this.country()]);

  // SHORT FORM: resets to the first option whenever options() changes
  readonly selected = linkedSignal(() => this.options()[0]);

  // LONG FORM: keep the user's choice if the new list still has it
  readonly kept = linkedSignal<ShippingOption[], ShippingOption>({
    source: this.options,
    computation: (options, previous) =>
      options.find((option) => option.id === previous?.value.id) ?? options[0],
  });
}

// the user picks: this.selected.set(express);
```

## Key points

- **Measured in the demo:** pick "Express" in India, then change the country:

  | Country after India | Short form (resets) | Long form (keeps if possible)         |
  | ------------------- | ------------------- | ------------------------------------- |
  | USA                 | Standard, 7 days    | **Express, 2 days** (USA has express) |
  | Japan               | Standard, 4 days    | Standard, 4 days (no express there)   |

- **Why not `computed()`?** It is read-only. Measured: `selected.set` is `undefined`, and [[typescript|TypeScript]] stops it with TS2339.
- **Why not a `signal()` plus an [[effect|`effect()`]] that sets it?** Measured, after `country.set('Japan')`:

  | Approach                 | `selected()` right after        | 50 ms later        |
  | ------------------------ | ------------------------------- | ------------------ |
  | `signal` + `effect` sync | ❌ "Standard, 5 days" (India's) | "Standard, 4 days" |
  | `linkedSignal`           | ✅ "Standard, 4 days"           | "Standard, 4 days" |

  An effect runs later, so for a moment the old value is visible. A `linkedSignal` is correct the moment you read it.

- **The long form** gives you `previous`: `{ source, value }` from the last run. It is `undefined` on the first run.
- **It is lazy and cached**, like `computed()`: the computation runs only when the signal is read after a change.
- **Where it shows up:** a selected tab or page number that resets when filters change, a form's editable copy of loaded data. Signal Forms and `resource()` use it internally.

## Say it like this

"linkedSignal is a writable signal that's derived from other signals. The user can set it, but when its source changes it resets to a newly computed value. In my demo, the delivery option resets to the first one when the country changes, and with the long form, using previous, it keeps the user's choice if the new country still offers it. An effect that sets a signal does the same job late: right after the change, it still showed the old country's option."
