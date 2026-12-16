## Definition

An **effect** is where [[ngrx|NgRx]] does side effects: HTTP calls, timers, `localStorage`, navigation. It listens to the stream of all [[action|actions]] (**`Actions`**), picks some with **`ofType()`**, does the work, and usually maps the result to a new action, such as **Load Success** or **Load Failure**. Reducers stay pure, and [[component|components]] only dispatch `Load`. An effect can be a plain function: **`createEffect(() => ..., { functional: true })`**, registered with **`provideEffects()`**.

## Example

```ts
export const loadProducts = createEffect(
  (actions$ = inject(Actions), http = inject(HttpClient)) =>
    actions$.pipe(
      ofType(ProductsActions.load),
      switchMap(({ url }) =>
        http.get<Product[]>(url).pipe(
          map((products) => ProductsActions.loadSuccess({ products })),
          catchError((error: HttpErrorResponse) =>
            of(ProductsActions.loadFailure({ error: `${error.status} ${error.statusText}` })),
          ),
        ),
      ),
    ),
  { functional: true },
);

// app.config.ts
providers: [provideStore({ products: productsReducer }), provideEffects({ loadProducts })];
```

## Key points

- **Measured in the demo:**

  | What                                                            | Result                                                                                             |
  | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
  | Start the app, `dispatch(load())`                               | @ngrx/effects/init → [Products] Load → [Products] Load Success                                     |
  | `switchMap`: `load()` twice in a row                            | 2 requests sent · **1 Load Success** (the first was cancelled)                                     |
  | `catchError` inside `switchMap`: a broken load, then a good one | Load → Load Failure → Load → Load Success · 3 products                                             |
  | `{ dispatch: false }` effect on Load Failure                    | actions: Load → Load Failure · it wrote a toast and **dispatched nothing**                         |
  | **No `catchError`:** 12 broken loads, then a good one           | 10 errors reached the ErrorHandler · 11 requests · the good load: **nothing (the effect is dead)** |

- **Put `catchError` inside the inner [[pipe|pipe]]** (inside `switchMap`). Then an error becomes a Failure action and the outer stream lives on.
- **Without it, NgRx resubscribes the effect after an error, but only 10 times** (`defaultEffectsErrorHandler`, measured): the 11th error ends the effect, and from then on `Load` does nothing, with no error on screen.
- **Pick the flattening [[operator|operator]] on purpose:** `switchMap` cancels the old request (search, load the latest), `concatMap` queues (save in order), `exhaustMap` ignores new ones while busy (login, submit), `mergeMap` runs all in parallel (delete several items).
- **`{ dispatch: false }`** is for effects that only do something (log, toast, navigate) and return no action. Without it, NgRx would dispatch whatever the stream emits.
- **`@ngrx/effects/init`** is dispatched once when the root effects start: use `ofType(ROOT_EFFECTS_INIT)` to load data at startup.
- `Actions`, `EffectSources` and `EffectsRunner` are `providedIn: 'root'`, so put `provideStore()` and `provideEffects()` in `app.config.ts`. (This lesson's [[route|route]] has its own store, so it lists those three classes in the route [[provider|providers]] too; without them it fails with NG0201.)

## Say it like this

**Q: What are NgRx effects?**

"Effects handle side effects like HTTP calls outside components and reducers. An effect listens for an action with ofType, calls the API inside switchMap, and maps the answer to a success or failure action, so reducers stay pure. catchError must go inside the switchMap, or one error kills the effect."
