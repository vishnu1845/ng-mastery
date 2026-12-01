## Definition

Before Angular 15, [[interceptor|interceptors]] were **classes** that `implements HttpInterceptor`, with an `intercept(req, next)` method that calls `next.handle(req)`. They are registered as a **multi [[provider|provider]]** on the `HTTP_INTERCEPTORS` token, and only run if `provideHttpClient()` includes **`withInterceptorsFromDi()`**. **Functional interceptors** (`HttpInterceptorFn` with `withInterceptors()`) are the modern, recommended way.

## Example

```ts
// THE CLASS STYLE (older apps)
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private readonly auth = inject(AuthStore);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.auth.token();
    return next.handle(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
  }
}

// app.config.ts
providers: [
  provideHttpClient(withInterceptorsFromDi()), // ⚠️ without this, the class never runs
  { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
];

// THE FUNCTIONAL STYLE (new code)
export const authInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ setHeaders: { Authorization: `Bearer ${inject(AuthStore).token()}` } }));

provideHttpClient(withInterceptors([authInterceptor]));
```

## Key points

- **Measured in the demo**, a request to a URL that echoes its headers:

  | Setup                                                         | Result                                                 |
  | ------------------------------------------------------------- | ------------------------------------------------------ |
  | class + `HTTP_INTERCEPTORS` + `withInterceptorsFromDi()`      | `Authorization: Bearer from-a-class`                   |
  | class + `HTTP_INTERCEPTORS`, ❌ no `withInterceptorsFromDi()` | **no header: the interceptor never ran**, and no error |
  | function + `withInterceptors([...])`                          | `Authorization: Bearer from-a-function`                |

- **The silent trap:** when migrating an [[ngmodule|NgModule]] app to `provideHttpClient()`, forgetting `withInterceptorsFromDi()` turns every class interceptor off, with no warning.

  | Class (`HttpInterceptor`)                   | Function (`HttpInterceptorFn`)       |
  | ------------------------------------------- | ------------------------------------ |
  | `intercept(req, next)` → `next.handle(req)` | `(req, next)` → `next(req)`          |
  | `HTTP_INTERCEPTORS` + `multi: true`         | `withInterceptors([...])`            |
  | needs `withInterceptorsFromDi()`            | nothing else                         |
  | order = provider order                      | order = array order                  |
  | `@Injectable()` class, DI via `inject()`    | `inject()` works inside the function |

- **Both together:** they run in the order their features are listed in `provideHttpClient(...)` (lesson "Execution order").
- **`HttpClientModule`** (deprecated) turns `withInterceptorsFromDi()` on by itself, which is why old apps never wrote it.
- **Migrating:** the body moves into a function almost unchanged. `next.handle(req)` becomes `next(req)`, and constructor injection becomes `inject()`.

## Say it like this

"Class interceptors are the older style: a class that implements HttpInterceptor, registered on the HTTP_INTERCEPTORS token with multi true. They only run if provideHttpClient includes withInterceptorsFromDi. In my demo, without it the class interceptor silently never ran, no error at all. That's a classic trap when migrating from HttpClientModule. Today I write functional interceptors and register them with withInterceptors; they're simpler, and their order is just the array order."
