## Definition

**`takeUntilDestroyed()`** is an RxJS [[operator|operator]] that **completes** a stream when the current [[component|component]], [[directive|directive]] or [[service|service]] is **destroyed**. It finds that owner through an **[[injection-context|injection context]]**, so call it in a field or the constructor; anywhere else, pass the **[[destroy-ref|`DestroyRef`]]**: `takeUntilDestroyed(this.destroyRef)`.

## Example

```ts
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export class Profile implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // ✅ CONSTRUCTOR: no argument needed
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => this.track(event));
  }

  ngOnInit(): void {
    // ✅ ngOnInit: pass the DestroyRef
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.save(value));
  }
}
```

## Key points

- **Measured in the demo**, a never-ending stream ended five ways. [[subscription|Subscriptions]] still open:

  | Where it is called                                    | While shown | After hiding                    |
  | ----------------------------------------------------- | ----------- | ------------------------------- |
  | constructor                                           | 1           | **0**                           |
  | ❌ `ngOnInit`, no argument                            | —           | throws **NG0203**               |
  | `ngOnInit` with `takeUntilDestroyed(this.destroyRef)` | 1           | **0**                           |
  | a service in the component's `providers`              | 1           | **0**: destroyed with it        |
  | a root service (`providedIn: 'root'`)                 | 1           | **1**: lives as long as the app |

- **It belongs to its owner, not to the caller.** In a root service it completes only when the app is destroyed, so it is not a way to stop a subscription "when the page closes". Return the [[observable|Observable]] from the service instead, and let the component subscribe, or use [[to-signal|`toSignal()`]] there.
- **Put it last** in the `pipe()`, or the operators after it (like `switchMap`) keep their inner subscriptions alive (topic 22).
- **Often you don't need it:** `toSignal()` and the [[async-pipe|`async` pipe]] unsubscribe for you. Use `takeUntilDestroyed()` when you subscribe for a **side effect** (saving, logging, navigating).
- **The old way:** a `destroy$ = new Subject<void>()`, `takeUntil(this.destroy$)`, and `ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }`. Same result, more code.

## Say it like this

"takeUntilDestroyed completes a stream when the component, directive or service it belongs to is destroyed. It finds that owner through the injection context, so I call it in the constructor or a field, and in ngOnInit I pass the DestroyRef. In my demo, calling it in ngOnInit without the DestroyRef threw NG0203. Also, it follows its owner: in a component-level service it ended with the component, but in a root service the subscription stayed open, because a root service lives as long as the app."
