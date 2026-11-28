## Definition

**`@Service()`** marks a class as a [[service|service]] and makes it **automatically available** in [[dependency-injection|dependency injection]]: one instance in the root [[injector|injector]] for the whole app, and [[tree-shaking|tree-shakable]]. It is the Angular 22 shorthand for `@Injectable({ providedIn: 'root' })`, and it requires `inject()` instead of constructor parameters.

## Example

```ts
@Service() // auto-provided in root
export class UserStore {
  private readonly http = inject(HttpClient);
}

@Service({ autoProvided: false }) // must be listed in a providers array
export class FormDraft {}

@Service({ factory: () => ({ apiUrl: '/api/v2', retries: 3 }) }) // the factory makes the value
export class ApiConfig {
  declare readonly apiUrl: string;
  declare readonly retries: number;
}

// The classic form, still fully supported
@Injectable({ providedIn: 'root' })
export class LegacyStore {}
```

## Key points

- **Measured in the demo**, asking Angular for each class:

  | Declared with                         | Not in any providers  | In `providers: [X]`   |
  | ------------------------------------- | --------------------- | --------------------- |
  | `@Service()`                          | ✓ root instance       | ✓ a second instance   |
  | `@Service({ autoProvided: false })`   | **NG0201**            | ✓                     |
  | `@Injectable({ providedIn: 'root' })` | ✓ root instance       | ✓ a second instance   |
  | `@Injectable()`                       | **NG0201**            | ✓                     |
  | No decorator, uses `inject()`         | **NG0201**            | ✓                     |
  | `@Service({ factory })`               | ✓ the factory's value | `{}`, factory skipped |

- **NG0201 "No [[provider|provider]] found"** means nothing told the injector how to make that class. Auto-provided classes skip that step.
- **`@Service()` forbids constructor injection.** A constructor parameter fails the build with **NG2028** "@Service class cannot use constructor dependency injection. Use the `inject` function instead."
- **Listing a class again creates another instance.** `providers: [WithService]` gave `#2` next to the root's `#1`. That is how [[component|component]]-level copies work (lesson 5).
- **A factory service listed in providers loses its factory.** `providers: [ApiConfig]` means `useClass: ApiConfig`, which calls `new ApiConfig()`, so the demo got `{}`. Inject a factory service, don't list it.
- **No [[decorator|decorator]] is fine with `inject()`.** A plain class worked once provided. A decorator is needed to auto-provide it, or to use constructor parameters (without one: NG0204).
- **When `@Injectable()` is still the choice:** existing code, constructor injection, or the rare `providedIn: 'platform'`.

## Say it like this

"@Service is the Angular 22 way to declare a service. By default it's auto-provided in the root injector, so it's a tree-shakable singleton, the same as @Injectable with providedIn root, just shorter. With autoProvided false, I have to list it in a providers array myself, otherwise I get NG0201, no provider found. It also has a factory option for services whose value is built by a function. One rule: an @Service class can't use constructor injection, the build fails with NG2028, so I use inject. @Injectable still works and is what most existing code uses."
