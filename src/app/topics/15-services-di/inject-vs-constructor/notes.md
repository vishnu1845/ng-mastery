## Definition

There are two ways to receive a dependency: the **`inject()` function** (modern, Angular 14+) and **constructor parameters** (classic). Both give the same instance. `inject()` is preferred because it works in field initializers and functions (guards, interceptors), is cleaner with inheritance, and avoids constructor parameter clutter.

## Example

```ts
// ✅ Modern
export class Users {
  private readonly store = inject(UserStore);
  protected readonly count = computed(() => this.store.users().length); // can use it right away
}

// 🕰 Classic: know it for older code
export class Users {
  constructor(private readonly store: UserStore) {}
}
```

## Key points

- **Measured in the demo:** the three cards (`inject()`, constructor, and a helper function) all show `GreetingStore #1`. Same instance, same result.
- **Field initializers:** fields run before the constructor assigns its parameters. With constructor injection, a field that reads the service directly, like `users = this.store.users`, fails the build with **TS2729** "Property 'store' is used before its initialization". Inside an arrow function, like `computed(() => this.store…)`, it compiles, because the function runs later. Old code avoided the question by doing this setup inside the constructor, like the demo's constructor card.
- **Reusable injection functions:** `injectLoudGreeting()` calls `inject()` itself and returns a [[signal|signal]], so any [[component|component]] gets it in one field. Constructor injection can't be wrapped in a function.
- **Inheritance:** with `inject()`, a subclass writes no constructor. With constructor injection, every subclass repeats the parent's parameters and passes them to `super()` (see `inheritance.ts` in the Code tab).
- **Functional guards, resolvers and interceptors** are plain functions: `inject()` is the only way there.
- **The tooling agrees:** the angular-eslint recommended config reports constructor injection as an error (`prefer-inject`), and `@Service()` classes reject it (NG2028). `ng generate @angular/core:inject` converts existing code.
- **The one rule for `inject()`:** it works only in an [[injection-context|injection context]], meaning field initializers, the constructor, factory functions and functional guards. In `ngOnInit` or a click handler it throws **NG0203** (see [constructor vs ngOnInit](/lifecycle-hooks/constructor-vs-oninit)).

## Say it like this

"Both inject and constructor injection give the same instance from the same injector, so it's about style and what each allows. inject is the modern standard: it works in field initializers, so other fields can use the service right away, which with constructor injection fails with TS2729. It works in plain functions like functional guards and interceptors, and in reusable inject helpers, and subclasses don't need to repeat parameters and call super. The only rule is that inject must run in an injection context. The lint rules and the @Service decorator now push everyone to inject, and there's a migration schematic for old code."
