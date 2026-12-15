## Definition

A **[[service|service]] test** checks a service's logic without any [[component|component]]. A plain class can be created with `new`. A service that calls `inject()` needs an **[[injection-context|injection context]]**, so get it from [[testbed|TestBed]] with **`TestBed.inject(CartService)`**: TestBed creates it and its dependencies, and you can swap those dependencies for fakes in `configureTestingModule({ providers })`. Every test gets a fresh [[injector|injector]], so a fresh service.

## Example

```ts
it('uses a fake PriceList', () => {
  TestBed.configureTestingModule({
    providers: [{ provide: PriceList, useValue: { priceOf: () => 100 } }],
  });
  const cart = TestBed.inject(CartService);
  cart.add('Ramen');

  expect(cart.total()).toBe(100);
});
```

## Key points

- **Measured in the demo:**

  | Measured                                                 | Result                                                                                                         |
  | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
  | `new CartService()` (it calls `inject(PriceList)`)       | `NG0203: The '_PriceList' token injection failed. inject() function must be called from an injection context…` |
  | `TestBed.inject(CartService)`, add Ramen and Gyoza       | total 1430; the same instance on the second `inject()`                                                         |
  | Two tests in a row                                       | first test 980, next test 0: a fresh service per test                                                          |
  | A fake `PriceList` with `useValue`                       | total 200 for two items                                                                                        |
  | `TestBed.runInInjectionContext(() => new CartService())` | works (total 450), but it is a second instance, not the one `TestBed.inject()` returns                         |

- **`providedIn: 'root'` services need no setup:** `TestBed.inject()` creates them. Add `providers` only to replace something.
- **Inside one test, a service is a [[singleton|singleton]]:** every `TestBed.inject()` returns the same object, like in the app. Between tests, TestBed resets.
- **Plain classes** (no `inject()`) are the easiest to test: `new` them with the values you want. That is one reason to keep logic in small pure functions and classes.
- `TestBed.runInInjectionContext()` is for functions that call `inject()`: functional [[route-guard|guards]], [[resolver|resolvers]], [[interceptor|interceptors]], or a class you want to construct yourself.
- Signals inside services work in tests like anywhere else: read them by calling them, `cart.total()`.

## Say it like this

"For a service I use TestBed.inject, because a service that calls inject needs an injection context. TestBed builds it with its dependencies, and I replace those with fakes in the providers. Each test gets a fresh injector, so no state leaks. In the demo, new CartService outside an injector failed with NG0203. TestBed.inject gave the same instance twice inside one test, the next test started from zero, and a fake price list of 100 yen made two items cost 200."
