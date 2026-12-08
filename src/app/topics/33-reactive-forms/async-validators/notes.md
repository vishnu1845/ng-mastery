## Definition

An **[[async-validator|async validator]]** checks a value **later**, usually by asking the server ("is this username taken?"). It is an **`AsyncValidatorFn`**: it returns an **[[observable|Observable]]** or a **[[promise|Promise]]** of errors or `null`. You pass it in **`asyncValidators`**. While it runs, the control's status is **`PENDING`**. It runs **only after every sync [[validator|validator]] passes**, and a newer value **cancels** the check still running.

## Example

```ts
// A FACTORY: inject the service now (injection context), use it on every check
export function usernameFree(): AsyncValidatorFn {
  const server = inject(UsernameServer);
  return (control) =>
    timer(300).pipe(                                   // wait for a pause in typing
      switchMap(() => server.isTaken(control.value)),  // cancelled if a newer value comes
      map((taken) => (taken ? { taken: 'That username is taken.' } : null)),
    );
}

readonly username = new FormControl('', {
  nonNullable: true,
  validators: [Validators.required, Validators.minLength(3)],
  asyncValidators: usernameFree(),
  updateOn: 'blur', // optional: one check per field visit
});
```

## Key points

- **Measured in the demo** (the pretend server answers in 400 ms and counts requests when they're sent):

  | Case                                                    | Result                                                                                  |
  | ------------------------------------------------------- | --------------------------------------------------------------------------------------- |
  | `setValue('admin')`                                     | **PENDING** right away; INVALID `{"taken":…}` later; `statusChanges`: PENDING → INVALID |
  | `setValue('ab')` (fails `minLength(3)`)                 | INVALID, **0** requests: async waits for sync validators                                |
  | Five values 50 ms apart, **no debounce**                | **3 requests** sent (for "mik", "mika", "mikasa"), 1 answer used                        |
  | The same with `timer(300)` + `switchMap`                | **1 request**                                                                           |
  | While PENDING                                           | `valid` false, `invalid` false, `pending` true                                          |
  | An async validator returning `null` (not an Observable) | development: **NG01101**; production: a `TypeError` about `subscribe`                   |

- **Cancelling isn't the same as not sending.** Angular unsubscribes from the old check, so an HTTP request is cancelled in the browser, but it was already sent. Debounce inside the validator (`timer` + `switchMap`), or use `updateOn: 'blur'`.
- **PENDING is neither valid nor invalid.** Don't let a submit treat it as invalid; show "Checking…", and disable the submit button only while pending, or wait for `statusChanges` to leave PENDING.
- **Inject in the factory, not in the returned function:** the factory runs while the [[component|component]] is created (an [[injection-context|injection context]]); the returned function runs later, where `inject()` fails.
- **Return `of(null)`, not `null`,** for an early "nothing to check".
- **The order is fixed:** sync validators first, async only when they all pass, so put cheap checks (`required`, `minLength`, a pattern) in front of the server.

## Say it like this

"An async validator returns an Observable or Promise of errors, usually from a server call. While it runs, the control is PENDING, which is neither valid nor invalid. It only runs once every sync validator passes: in my demo 'ab' failed minLength and the server got zero requests. A new value cancels the running check, but the request was already sent: five quick values sent three requests. Adding timer(300) with switchMap inside the validator cut that to one. I inject the service in the factory function, outside the returned validator."
