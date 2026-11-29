## Definition

**`HttpClient`** is Angular's [[service|service]] for talking to a server over HTTP. Every method returns an [[observable|Observable]]. **`provideHttpClient()`** makes it available to the whole app; you call it once in `app.config.ts`, with **features** like `withInterceptors()` added as arguments. In Angular 22 it sends requests with the browser's **`fetch`** API by default.

## Example

```ts
// app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
};

// any service or component
export class UsersApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<User[]>('/api/users');
  }
}
```

## Key points

- **Measured in the demo**, the same GET through two setups, checked with the browser's Resource Timing API:

  | Setup                           | Sent by                                             |
  | ------------------------------- | --------------------------------------------------- |
  | `provideHttpClient()`           | **fetch**                                           |
  | `provideHttpClient(withXhr())`  | **XMLHttpRequest**                                  |
  | no `provideHttpClient()` at all | ❌ **NG0201**: "No provider found for `HttpClient`" |

- **The features**, all passed to `provideHttpClient(...)`:

  | Feature                        | What it does                                                                   |
  | ------------------------------ | ------------------------------------------------------------------------------ |
  | `withInterceptors([...])`      | Functional interceptors (topic 24)                                             |
  | `withXhr()`                    | Use `XMLHttpRequest` instead of fetch. Needed for **upload progress**          |
  | `withFetch()`                  | ⚠️ Deprecated: fetch is already the default                                    |
  | `withInterceptorsFromDi()`     | Old class interceptors registered with `HTTP_INTERCEPTORS`                     |
  | `withXsrfConfiguration({...})` | Change the XSRF cookie and header names. `withNoXsrfProtection()` turns it off |
  | `withRequestsMadeViaParent()`  | A lazy route's client sends requests through the parent's interceptors         |
  | `withJsonpSupport()`           | ⚠️ Deprecated in 22.1 (XSS risk)                                               |

- **Fetch is the new default.** Before Angular 22, the default was `XMLHttpRequest`, and you added `withFetch()` to switch. Now it is the other way round. Fetch also works on the server for [[ssr|SSR]]; `withXhr()` on the server is deprecated and planned for removal in Angular 23.
- **`HttpClientModule` is deprecated.** Older apps import it in an [[ngmodule|NgModule]]; the replacement is `provideHttpClient(withInterceptorsFromDi())`. Note: importing it still sets up the **XHR** backend.
- **Per-request options passed straight to fetch:** `keepalive`, `priority`, `cache`, `mode`, `redirect`, `credentials`, `integrity`, `referrer` and `referrerPolicy`. `timeout` (in ms) works on both backends.
- Requests are **lazy**: nothing is sent until something subscribes (next lesson).

## Say it like this

"HttpClient is Angular's service for HTTP calls, and every method returns an Observable. I enable it once with provideHttpClient in app.config, and add features like withInterceptors as arguments. Since Angular 22 it uses fetch by default; in my demo the browser's timing API confirmed fetch, and with withXhr it was XMLHttpRequest. I only need withXhr for upload progress. Without provideHttpClient, injecting HttpClient throws NG0201, no provider."
