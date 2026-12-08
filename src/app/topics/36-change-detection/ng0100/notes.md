## Definition

**NG0100, `ExpressionChangedAfterItHasBeenCheckedError`**, means a binding's value changed **during** a [[change-detection|change detection]] run, after Angular had already rendered it. Data should flow one way, top-down, in a single pass. In **development** builds Angular reads the bindings a second time right after each tick and throws NG0100 when a value differs. **Production** builds skip that second read: no error, the screen just keeps the **old** value until something triggers another check.

## Example

```ts
// ✗ BROKEN: the view already showed 'Loading'
@Component({ changeDetection: ChangeDetectionStrategy.Eager, template: '{{ status }}' })
export class Status implements AfterViewInit {
  status = 'Loading';
  ngAfterViewInit() {
    this.status = 'Ready'; // NG0100 in development
  }
}

// ✓ FIX 1: a signal tells Angular to look again
readonly status = signal('Loading');
ngAfterViewInit() {
  this.status.set('Ready');
}

// ✓ FIX 2: set it before the view is checked (field, constructor, ngOnInit)
ngOnInit() {
  this.status = 'Ready';
}
```

## Key points

- **Measured in the demo** (each case runs one `appRef.tick()`; the result says which build ran it):

  | What                                                                  | Development                        | Production                                            |
  | --------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------- |
  | Eager: `ngAfterViewInit() { this.status = 'Ready' }`                  | **threw NG0100**, screen "Loading" | no error, screen **"Loading"**, field "Ready"         |
  | The same code with no setting (OnPush)                                | no error, screen "Loading"         | no error, screen "Loading"                            |
  | Fix: a signal set in `ngAfterViewInit()`                              | no error, screen **"Ready"**       | no error, screen "Ready"                              |
  | Fix: set it in `ngOnInit()`                                           | no error, screen "Ready"           | no error, screen "Ready"                              |
  | Eager: `{{ lucky() }}` returns `Math.random()`                        | threw NG0100                       | no error, a random number                             |
  | Eager parent `{{ title }}`, a child emits a new title in `ngOnInit()` | threw NG0100, screen "Loading"     | no error, screen **"Loading"**, field "Hokage office" |

- **The error is the messenger, not the bug.** Production hides it and shows stale data, which is worse. Fix the data flow instead of silencing it.
- **[[onpush|OnPush]] hides it too.** The second read checks only views marked dirty, and the OnPush view wasn't: no error, but the screen is still wrong.
- **Common causes:** writing a bound field in `ngAfterViewInit`/`ngAfterContentInit`; a child changing its parent's data while the parent is checked (outputs or a shared [[service|service]] in `ngOnInit`); getters or methods that return a new value on every call (`Math.random()`, `new Date()`, a new object).
- **Fixes, best first:** make the value a [[signal|signal]] or [[computed|`computed()`]]; compute it before rendering (`ngOnInit`, the constructor, an input transform); in the child-to-parent case, let the parent own the value; read [[dom|DOM]] sizes in `afterNextRender()` and write a signal. Avoid `setTimeout()` and `detectChanges()` wrappers: they hide the bug.
- The error page has the full message and a runnable repro: NG0100.

## Say it like this

"NG0100, ExpressionChangedAfterItHasBeenChecked, means a binding changed during change detection, after Angular had rendered it. In development Angular reads the bindings a second time after each tick and throws when a value differs. Production skips that read, so the screen silently keeps the old value. In my demo setting a field in ngAfterViewInit threw in development and showed stale text in production. A signal set at the same moment, or a value set in ngOnInit, rendered correctly. The fix is a one-way data flow, not hiding the error."
