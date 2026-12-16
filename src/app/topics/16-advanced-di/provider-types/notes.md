## Definition

A **[[provider|provider]]** tells an [[injector|injector]] **how to create the value for a token**. There are four kinds: **`useClass`** (create an instance of a class), **`useValue`** (use a ready value), **`useFactory`** (call a function), and **`useExisting`** (an alias for another token).

## Example

```ts
@Component({
  providers: [
    Logger, // shorthand for { provide: Logger, useClass: Logger }
    { provide: AuditLogger, useExisting: Logger }, // alias: the same instance
    { provide: FileLogger, useClass: Logger }, // the same class, a new instance
    { provide: AppConfig, useValue: { apiUrl: '/api/v2', retries: 3 } },
    { provide: ApiClient, useFactory: () => new ApiClient(inject(AppConfig).apiUrl) },
  ],
})
export class Settings {}
```

## Key points

- **Measured in the demo:**

  | Provider                                        | `inject()` gave                  |
  | ----------------------------------------------- | -------------------------------- |
  | `Logger`                                        | Logger **#1**                    |
  | `{ provide: AuditLogger, useExisting: Logger }` | Logger **#1**, the same instance |
  | `{ provide: FileLogger, useClass: Logger }`     | Logger **#2**, a new instance    |
  | `useValue`                                      | the object, as written           |
  | `useFactory` with `inject()` inside             | ApiClient for /api/v2            |

  A message sent through AuditLogger landed in Logger #1's list; one through FileLogger in #2's.

- **`useExisting` vs `useClass`** is the classic question: `useExisting` points to the instance another token already has, `useClass` creates its own. Use `useExisting` to expose one [[service|service]] under a second name.
- **`useFactory`** can call `inject()` inside, so it builds values from other dependencies or from settings. (The old `deps: [...]` array is no longer needed.)
- **The token is often an abstract class** (`AuditLogger`, `AppConfig`): it exists at runtime, unlike an interface, and it describes the shape. Lesson 3 covers [[injection-token|`InjectionToken`]].
- **`forwardRef()`** is for a class used before its declaration, like a provider array above the class it points to (the demo's `FORMATTER_PROVIDERS`). Without it, [[typescript|TypeScript]] stops the build: **[TS2449](/errors/ts2449)** "Class 'UpperFormatter' used before its declaration".
- **Not needed for a [[component|component]]'s own [[decorator|decorator]] anymore (measured):** `providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: MyInput, multi: true }]` inside `MyInput`'s own `@Component` compiled, and the injector returned the component itself. Most tutorials and older code still write `forwardRef(() => MyInput)` there, which also works.

## Say it like this

**Q: What provider types does Angular have?**

"There are four. useClass creates an instance of a class, useValue gives a ready value like a config object, useFactory calls a function that can use inject(), and useExisting creates an alias to another token. The classic question is useClass versus useExisting: useExisting shares the same instance, while useClass creates a new one."
