## Definition

**`ErrorHandler`** is the one place where Angular sends every error it catches: errors thrown in event handlers, [[template|templates]], [[effect|effects]] and [[lifecycle-hook|lifecycle hooks]]. The default one only prints `console.error('ERROR', error)`. You replace it with your own class to show a message, keep a log, or report the error to a server. Errors that happen outside Angular, in a `setTimeout` or a promise nobody catches, only reach it with **`provideBrowserGlobalErrorListeners()`**, which listens to the window's `error` and `unhandledrejection` events.

## Example

```ts
@Injectable()
export class AppErrorHandler implements ErrorHandler {
  private readonly log = inject(ErrorLog);

  handleError(error: unknown): void {
    this.log.add(error instanceof Error ? error.message : String(error));
  }
}

// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: AppErrorHandler },
  ],
};
```

## Key points

- **Measured in the demo** (each case runs a small second app with its own handler):

  | Measured                                                        | Result                                                                       |
  | --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
  | The default `ErrorHandler`                                      | `console.error('ERROR', error)`, nothing else                                |
  | `(click)` handler throws, clicked twice                         | the handler got it twice, the app kept working (2 orders)                    |
  | `{{ menu() }}` throws while the dish changes                    | the handler got it; the screen kept the **old** text until the bug was fixed |
  | An `effect()` throws                                            | the handler got it                                                           |
  | `ngOnInit()` throws while the app starts                        | the handler got it, the app still started                                    |
  | `setTimeout(() => { throw … })` without / with the listeners    | nothing / `The delivery timer broke`                                         |
  | A rejected promise nobody catches, without / with the listeners | nothing / `The payment was refused`                                          |
  | `{ provide: ErrorHandler, useClass: AppErrorHandler }`          | the error is in `ErrorLog`, `console.error` calls: 0                         |

- **One handler per app.** Provide it in `app.config.ts`. A class that `implements ErrorHandler` needs only `handleError(error)`.
- **New apps already have the listeners:** `ng new` adds `provideBrowserGlobalErrorListeners()` to `app.config.ts` (this site has it too). Without it, timer and promise errors only reach the browser console.
- **Errors do not stop the app.** Angular catches them, calls the handler, and carries on. A template that throws keeps its old [[dom|DOM]], so users see stale data, not a blank page.
- **Keep `handleError` safe:** it must never throw. Avoid injecting [[service|services]] that need the `Router` or [[http-client|`HttpClient`]] in the constructor; inject lazily or use `HttpBackend` (see the reporting lesson).
- `error` is `unknown`: a [[library|library]] can throw a string or an object, so check before reading `.message`.

## Say it like this

"ErrorHandler is where Angular sends every error it catches, from click handlers, templates, effects and lifecycle hooks. The default one only prints to the console, so I provide my own class to show a message or report it. Errors in timers and loose promises need provideBrowserGlobalErrorListeners. In the demo, a click handler threw twice and the app kept working, a broken template kept its old text, and a timer error reached my handler only when the global listeners were provided."
