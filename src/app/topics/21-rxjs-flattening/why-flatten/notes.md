## Definition

A **[[higher-order-observable|higher-order Observable]]** is an [[observable|Observable]] whose values are **Observables**. It's what you get when you `map` each value to a request: `ids$.pipe(map((id) => getUser(id)))` emits Observables, not users. **Flattening [[operator|operators]]** (`switchMap`, `mergeMap`, `concatMap`, `exhaustMap`) convert an outer value into an inner Observable (usually an HTTP call), **subscribe to it for you**, and emit its results. The difference between them is how they handle **overlapping** inner Observables.

## Example

```ts
// ❌ MAP: emits Observable<User> objects, no request is even sent
this.route.paramMap.pipe(map((params) => this.api.getUser(params.get('id')!)));

// ❌ NESTED SUBSCRIBE: works, but can't be cancelled and can show stale data
this.route.paramMap.subscribe((params) => {
  this.api.getUser(params.get('id')!).subscribe((user) => (this.user = user));
});

// ✅ FLATTEN: one subscription, the old request is cancelled
this.route.paramMap
  .pipe(switchMap((params) => this.api.getUser(params.get('id')!)))
  .subscribe((user) => (this.user = user));
```

## Key points

- **Measured in the demo**, `ids$` emits 1, 2, 3:

  | Pipe                             | Output                                  |
  | -------------------------------- | --------------------------------------- |
  | `map((id) => getUser(id))`       | Obs Obs Obs: three Observables, no data |
  | `switchMap((id) => getUser(id))` | Asha Ravi Meera                         |

  With `map`, `user.name` on the result fails the build with [TS2339](/errors/ts2339): "Property 'name' does not exist on type 'Observable<User>'."

- ⚠️ **The race condition, measured.** "an" takes 800 ms to search, "ang" 200 ms, and "ang" is typed 100 ms after "an":

  | Code               | The screen ended up showing   |
  | ------------------ | ----------------------------- |
  | nested `subscribe` | ✗ results for **"an"** (old!) |
  | `switchMap`        | ✓ results for **"ang"**       |

  With nested subscribes every response lands, so whichever arrives **last** wins, even if it's for an old search.

- ⚠️ **Nested subscriptions escape.** Unsubscribing the outer subscription at 100 ms: with a nested subscribe the response **still arrived**; with `switchMap` it **did not**. A destroyed [[component|component]] with nested subscribes keeps receiving data.
- **Rule:** if you write `subscribe` inside `subscribe`, use a flattening operator instead.
- **Which one?** It only matters when a new value arrives **while a request is still running**:

  | Operator     | A new value while one is running… | Use it for                        |
  | ------------ | --------------------------------- | --------------------------------- |
  | `switchMap`  | cancels the old one               | search, route params, latest only |
  | `mergeMap`   | runs both at once                 | independent work, max speed       |
  | `concatMap`  | waits in a queue                  | order matters (saves)             |
  | `exhaustMap` | is ignored                        | login, pay, no double submit      |

## Say it like this

"When each value should start an HTTP call, map isn't enough: it gives me an Observable of Observables, and nothing even subscribes to the inner ones. The beginner fix is subscribing inside subscribe, but that's an anti-pattern: I can't cancel the inner requests, and old responses can overwrite new ones. In my demo a slow search for 'an' arrived after a fast one for 'ang', and the screen showed the wrong results. Flattening operators solve it: they subscribe to the inner Observable for me and decide what happens when a new value comes while a request is still running. switchMap cancels the old one, mergeMap runs them in parallel, concatMap queues them, and exhaustMap ignores the new one."
