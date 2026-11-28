## Definition

An **[[injection-token|InjectionToken]]** is a **DI key for values that aren't classes**, like a string, a config object or a function. A class can be its own token; an interface or a string can't, so we create a token object with a description and a type.

## Example

```ts
// With a default: providedIn 'root' + a factory, nothing to register
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => 'https://api.ngmastery.dev',
});

// Without a default: someone must provide it
export interface FeatureFlags {
  newCheckout: boolean;
}
export const FEATURE_FLAGS = new InjectionToken<FeatureFlags>('FEATURE_FLAGS');

// Override for one area of the app
providers: [{ provide: API_URL, useValue: 'http://localhost:3000' }];

// Read it, typed
private readonly url = inject(API_URL); // string
private readonly flags = inject(FEATURE_FLAGS, { optional: true }); // FeatureFlags | null
```

## Key points

- **Measured in the demo:**

  |                                   | Outside                   | Inside `<app-mock-zone>` |
  | --------------------------------- | ------------------------- | ------------------------ |
  | `API_URL` (has a root factory)    | https://api.ngmastery.dev | http://localhost:3000    |
  | `FEATURE_FLAGS`, `optional: true` | **null**                  | `{ newCheckout: true }`  |
  | `FEATURE_FLAGS` without optional  | **throws NG0201**         |                          |

- **Why not an interface?** Interfaces disappear when [[typescript|TypeScript]] compiles, so there is nothing to look up at runtime: `inject(AppConfig)` with an interface fails with **[TS2693](/errors/ts2693)** "only refers to a type, but is being used as a value here".
- **The description shows up in errors:** a development build says "No [[provider|provider]] found for `InjectionToken FEATURE_FLAGS`". Use a clear name.
- **The generic type flows through:** `inject(API_URL)` is a `string`, and `{ optional: true }` adds `| null`, so the compiler makes us handle the missing case.
- **Typical tokens:** an API base URL, a feature-flag object, `WINDOW` or `LOCAL_STORAGE` wrappers (easy to replace in tests and on the server), and Angular's own like `DOCUMENT`, `APP_ID` and `NG_VALIDATORS`.

## Say it like this

"InjectionToken is how we inject things that aren't classes, like a config object, a URL or a function. We create it with a description and a type, InjectionToken of string for example, and we can give it a default with providedIn root and a factory, so nothing has to be registered. Any part of the app can override it with a provider, which is great for mock setups and tests. We need it because interfaces disappear at runtime, so they can't be DI keys; TypeScript even stops the build with TS2693. And inject with optional true gives null instead of the NG0201 error when nobody provides it."
