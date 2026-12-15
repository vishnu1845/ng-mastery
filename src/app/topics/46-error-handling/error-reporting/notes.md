## Definition

Errors on users' screens are invisible to you unless the app **reports** them. A reporting [[error-handler|`ErrorHandler`]] turns each error into a small report (name, message, page, release, time, the top of the stack) and sends it to a server. Good reporters **group repeats** (one error in a loop must not send a thousand requests), **skip expected errors** like a 404, **send in batches**, use **`navigator.sendBeacon()`** when the tab closes, and **never throw** themselves. Tools like Sentry do the same, plus [[source-map|source maps]] to turn [[minification|minified]] stacks back into your code.

## Example

```ts
@Injectable()
export class ErrorReporter implements ErrorHandler {
  // HttpBackend skips every interceptor: a broken interceptor can't break reporting (or loop)
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly pending = new Map<string, ErrorReport>();
  private timer?: ReturnType<typeof setTimeout>;

  handleError(error: unknown): void {
    if (isExpected(error)) return; // a 401 or 404 is an answer, not a bug
    const { name = 'Error', message = String(error) } = error as Partial<Error>;
    const same = this.pending.get(`${name}: ${message}`);
    if (same) same.count++;
    else this.pending.set(`${name}: ${message}`, { name, message, count: 1, release: RELEASE });
    this.timer ??= setTimeout(() => this.flush(), 1000);
  }
}
```

## Key points

- **Measured in the demo** (the reports go to this site's own server):

  | Measured                                             | Result                                                                                 |
  | ---------------------------------------------------- | -------------------------------------------------------------------------------------- |
  | The same error 3 times, another once, then `flush()` | 2 waiting, then the server stored `The kitchen is closed ×3, The menu has no price ×1` |
  | The fields of a report                               | `session, name, message, count, url, release, time, stack`                             |
  | A 404, a 401 and a 500 `HttpErrorResponse`           | only the 500 was stored                                                                |
  | An interceptor that throws on every request          | interceptor calls: 0, the report was sent                                              |
  | The report server answers 503                        | `flush()` resolved `false`, nothing thrown: the report was dropped                     |
  | The tab closes before the timer (`pagehide`)         | `sendBeacon()` delivered it                                                            |
  | The first stack line of a production error           | production: `chunk-<hash>.js, line 3`: a minified file, not your `.ts` file and line   |

- **Never let the reporter fail loudly.** A handler that throws, or reports its own failure, can loop forever. Catch everything inside it.
- **`HttpBackend` instead of [[http-client|`HttpClient`]]'s chain:** the auth [[interceptor|interceptor]] might be the thing that is broken.
- **Group and cap:** one key per error (name and message), a `count`, and a limit per page load.
- **Add context, not secrets:** the [[route|route]], the release, the browser. Never tokens, passwords or form contents.
- **Readable stacks need source maps.** Production code is minified; upload hidden source maps (`"sourceMap": { "scripts": true, "hidden": true }`) to your error tool, and don't serve them to everyone.
- Report in production; in development, the console is enough.

## Say it like this

"In production I can't see users' consoles, so my ErrorHandler reports errors to a server. It groups repeats with a count, skips expected answers like a 404, sends a batch after a second, uses sendBeacon when the tab closes, and never throws. It posts through HttpBackend, so a broken interceptor can't stop it. In the demo, three identical errors became one report with count three, the 404 was skipped, and a throwing interceptor was called zero times. Production stacks are minified, so I upload hidden source maps."
