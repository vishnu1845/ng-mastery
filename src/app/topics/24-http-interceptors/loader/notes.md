## Definition

A **loader [[interceptor|interceptor]]** shows a global spinner while requests are running. It calls `loader.show()` when a request starts and `loader.hide()` in **`finalize`** when it ends. The loader must **count** the running requests, because several can run at once: the spinner shows while the count is above zero.

## Example

```ts
@Injectable({ providedIn: 'root' })
export class Loader {
  private readonly active = signal(0);
  readonly visible = computed(() => this.active() > 0);

  show(): void {
    this.active.update((count) => count + 1);
  }
  hide(): void {
    this.active.update((count) => count - 1);
  }
}

export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  const loader = inject(Loader);
  loader.show();
  // FINALIZE: success, error or cancel, the count always goes back down
  return next(req).pipe(finalize(() => loader.hide()));
};

// app.html
@if (loader.visible()) {
  <app-spinner />
}
```

## Key points

- **Measured in the demo**, three requests at once (300, 800 and 1500 ms):

  | Loader                 | The spinner hid at | Requests still running then |
  | ---------------------- | ------------------ | --------------------------- |
  | ✅ a counter           | **1512 ms**        | none                        |
  | ❌ one true/false flag | **311 ms**         | **2**                       |

  With a flag, the first request to finish sets it to `false` for everyone.

- **`finalize`, not `tap`:** an error or a cancelled request never reaches `next`. If `hide()` were only in `tap`, the count would never go down and the spinner would **spin forever**.
- **Background requests** (polling, prefetching) shouldn't show a spinner. Let them opt out with an `HttpContext` token (lesson "Skipping with HttpContext").
- **Avoid flicker:** many apps wait ~200 ms before showing the spinner, so fast requests never flash it.

## Say it like this

"A loader interceptor shows a global spinner while requests run. It calls show when a request starts and hide in finalize, so errors and cancels also count down. The important part is that the loader counts the running requests instead of using one boolean. In my demo I sent three requests: with a counter the spinner hid at 1.5 seconds when the last one finished, and with a true/false flag it hid at 300 milliseconds, while two were still running."
