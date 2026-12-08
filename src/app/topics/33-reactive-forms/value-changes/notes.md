## Definition

Every control, group and array has [[observable|Observables]] that report changes: **`valueChanges`** (the new value), **`statusChanges`** (VALID, INVALID, PENDING, DISABLED) and, since Angular 18, **`events`**: one stream of typed events: `ValueChangeEvent`, `StatusChangeEvent`, `TouchedChangeEvent`, `PristineChangeEvent`, `FormSubmittedEvent` and `FormResetEvent`. They emit only on **changes**, not the current value, and changes **bubble** from a control to its parents.

## Example

```ts
// SEARCH AS YOU TYPE
readonly search = new FormControl('', { nonNullable: true });
readonly users = toSignal(
  this.search.valueChanges.pipe(
    debounceTime(300),
    map((text) => text.trim()),
    distinctUntilChanged(),
    switchMap((city) => this.api.list(city)), // newer search cancels the older request
  ),
  { initialValue: [] },
);

// EVERYTHING IN ONE STREAM
this.form.events.pipe(takeUntilDestroyed()).subscribe((event) => {
  if (event instanceof TouchedChangeEvent) this.saveDraft();
  if (event instanceof FormSubmittedEvent) this.track('submit');
});
```

## Key points

- **Measured in the demo** (a group `{ name (required), city }`):

  | Case                                                | Result                                                           |
  | --------------------------------------------------- | ---------------------------------------------------------------- |
  | `name.setValue('Asha')`: emission order             | name.value → name.status → form.value → form.status              |
  | Inside `name.valueChanges`, read `form.value.name`  | **still `""`**: the parent updates after the child emits         |
  | Subscribe, change nothing                           | emitted **0** times: no current value                            |
  | `toSignal(form.valueChanges)` before a change       | **`undefined`**                                                  |
  | `form.events`: setValue, markAsTouched, markAsDirty | Value · Status(VALID) · Touched(true) · Pristine(false)          |
  | `form.events`: `reset()`                            | Touched(false) · Value(nulls) · Status(INVALID) · Reset          |
  | `setValue('Asha', { emitEvent: false })`            | **0 events**, but the value and status did change                |
  | `name.setValue('Asha', { onlySelf: true })`         | name VALID; form **still INVALID**, `form.value.name` still `""` |

- **Read the emitted value, not the parent:** in a child's `valueChanges`, `form.value` is one step behind. Use the argument, or subscribe to the group.
- **Start with the current value** when you need it: `toSignal(form.valueChanges, { initialValue: form.value })` or `startWith(form.value)`.
- **`events` replaces several streams:** touched and pristine changes, submit and reset had no Observable before Angular 18. Check the type with `instanceof`; `event.source` is the control that changed.
- **Unsubscribe:** `takeUntilDestroyed()` or [[to-signal|`toSignal()`]]. A form lives as long as its [[component|component]], but a subscription to a [[service|service]]'s control doesn't end by itself.
- **`emitEvent: false` inside a subscription** prevents loops (setting a value from its own `valueChanges`).

## Say it like this

"Every control has valueChanges and statusChanges, and since Angular 18 a single events stream with value, status, touched, pristine, submitted and reset events. They only emit changes, never the current value: in my demo toSignal of valueChanges was undefined until I typed, so I give it an initialValue. Changes bubble from the control to the group, and the parent updates last: inside the name control's valueChanges, form.value still had the old name. For search boxes I pipe valueChanges through debounceTime, distinctUntilChanged and switchMap, so each pause sends one request."
