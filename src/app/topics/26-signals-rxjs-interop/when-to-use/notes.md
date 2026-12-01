## Definition

**Signals** hold **state**: a value that is always there and can change, like the cart, the current user, a selected tab. **RxJS** handles **events and async work over time**: clicks, keystrokes, HTTP calls, WebSockets, and the timing between them ([[debouncing|debounce]], cancel, retry, combine). Modern Angular uses **[[signal|signals]] for state** and **RxJS for the async edges**, connected with [[to-signal|`toSignal()`]] and [[to-observable|`toObservable()`]].

## Example

```ts
export class ProductSearch {
  private readonly api = inject(ProductsApi);

  // STATE: signals
  readonly query = signal('');
  readonly page = signal(1);

  // ASYNC OVER TIME: RxJS (debounce, cancel old requests)
  readonly results = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      switchMap((q) => this.api.search(q)),
    ),
    { initialValue: [] },
  );

  // DERIVED STATE: signals again
  readonly count = computed(() => this.results().length);
}
```

## Key points

- **Measured in the demo:** type "a", then "ab" 100 ms later; the "a" search takes 900 ms, "ab" takes 200 ms:

  | Approach                                      | Answers arrived | The screen shows        |
  | --------------------------------------------- | --------------- | ----------------------- |
  | signal + `effect()` that subscribes           | ab, **a**       | ❌ results for **"a"**  |
  | `toObservable()` + `switchMap` + `toSignal()` | ab              | ✅ results for **"ab"** |

  The effect started both requests and let the slow, old one win. `switchMap` cancelled it.

- **The rule of thumb:**

  | Use signals for                                | Use RxJS for                                         |
  | ---------------------------------------------- | ---------------------------------------------------- |
  | component and app **state**                    | **events** you must not miss (clicks, messages)      |
  | values **derived** from state (`computed`)     | **timing**: debounce, throttle, delay, interval      |
  | what the **template** reads                    | **cancelling** and **racing** requests (`switchMap`) |
  | inputs, outputs, queries, forms (Signal Forms) | **retry**, polling, WebSockets, combining streams    |

- **Can signals replace RxJS?** Not fully. Signals have no notion of time: they hold the **current** value, and several quick changes collapse into one. For state, yes, signals replace most [[behavior-subject|`BehaviorSubject`]] stores. For async flows, RxJS (or `resource()`, which also cancels stale loads, topic 27) is still the tool.
- **Can RxJS replace signals?** It used to, but [[template|templates]], inputs, [[computed|`computed()`]] and [[zoneless|zoneless]] [[change-detection|change detection]] are now built on signals, so state belongs there.
- **The boundary:** convert at the edges, once. HTTP and events stay RxJS until they become state with `toSignal()`; state becomes a stream with `toObservable()` only when you need time-based [[operator|operators]].

## Say it like this

"I use signals for state and RxJS for events and async work over time. Signals hold the current value, derived values and everything the template reads. RxJS handles debouncing, cancelling, retrying and WebSockets. In my demo, a search done with an effect showed results for 'a' after I typed 'ab', because the slow old request finished last; with toObservable and switchMap it showed 'ab'. So signals don't replace RxJS: they replace BehaviorSubject stores, and I connect the two with toSignal and toObservable."
