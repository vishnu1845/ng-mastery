## Definition

**Multi [[provider|providers]]** let **many providers add to one token**. With `multi: true`, the [[injector|injector]] collects every value into an **array** instead of keeping only the last one. Angular uses this for extension points: anyone can add an item without knowing about the others.

## Example

```ts
export const TRACKERS = new InjectionToken<Tracker[]>('TRACKERS');

providers: [
  { provide: TRACKERS, useClass: ConsoleTracker, multi: true },
  { provide: TRACKERS, useClass: CounterTracker, multi: true },
];

// One inject, every tracker
private readonly trackers = inject(TRACKERS); // [ConsoleTracker, CounterTracker]
send(event: string) {
  this.trackers.forEach((tracker) => tracker.track(event));
}
```

## Key points

- **Measured in the demo:**

  | Providers for one token | `inject()` gave (production build)                                   |
  | ----------------------- | -------------------------------------------------------------------- |
  | two regular providers   | `["b"]`: **the last one wins**                                       |
  | two with `multi: true`  | `["a","b"]`: **all of them, in order**                               |
  | multi, then regular     | `["b"]`: the regular one silently replaced the list                  |
  | regular, then multi     | **TypeError** "Cannot read properties of undefined (reading 'push')" |

- **Mixing is a bug.** Development builds throw "Cannot mix multi providers and regular providers" for both mixed cases. Production builds skip that check (Angular's source guards it with `ngDevMode`), so the same mistake becomes a silent override or a `TypeError`.
- **A child doesn't add to the parent's list, it starts a new one.** The checkout area's button saw only `CheckoutTracker`, not the page's two trackers. The same happened with a child [[environment-injector|environment injector]]: it saw only its own value, not the parent's two.
- **Where Angular uses it:** `HTTP_INTERCEPTORS` (class interceptors), `NG_VALIDATORS` and `NG_VALUE_ACCESSOR` (forms), `APP_INITIALIZER` and `ENVIRONMENT_INITIALIZER` (old style; now `provideAppInitializer()` and `provideEnvironmentInitializer()`).

## Say it like this

"Multi providers let several providers contribute to one token. With multi true, the injector collects all the values into an array, so injecting the token gives the whole list. Without it, the last provider simply wins. That's how Angular builds extension points: HTTP_INTERCEPTORS, NG_VALIDATORS, NG_VALUE_ACCESSOR. Two things to watch: never mix multi and regular providers for one token, because development builds throw and production builds silently break, and remember that a child injector starts its own list, so a component that adds one provider doesn't see the parent's ones."
