## Definition

A **multi-step form** (a wizard) is **one [[form-group|`FormGroup`]]** with a **nested group per step** (`account`, `address`, `plan`), plus a `step` [[signal]] that says which group is on screen. **Next** checks only the current step's group; **Back** never validates, and the values stay because it is one form. The stepper opens a step only when every step before it is valid, and **submit** checks everything again and jumps to the first step with a problem.

## Example

```ts
readonly form = this.fb.group({
  account: this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
  }),
  address: this.fb.group({
    city: ['', Validators.required],
    pin: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  }),
  plan: this.fb.group({ plan: ['pro'], terms: [false, Validators.requiredTrue] }),
});
readonly step = signal(0);

next() {
  const current = this.group(this.step());
  if (current.invalid) {
    current.markAllAsTouched(); // show this step's errors, stay here
    return;
  }
  this.step.update((step) => step + 1);
}

async submit() {
  const broken = this.steps.findIndex((_, index) => this.group(index).invalid);
  if (broken !== -1) {
    this.group(broken).markAllAsTouched();
    this.step.set(broken); // take the user to the first step with a problem
    return;
  }
  const { account, address, plan } = this.form.getRawValue();
  await firstValueFrom(this.http.post('api/users', { ...account, ...address, plan: plan.plan }));
}
```

<!-- prettier-ignore -->
```html
<form [formGroup]="form" (ngSubmit)="submit()">
  @switch (step()) {
    @case (0) {
      <fieldset formGroupName="account">…</fieldset>
    }
    @case (1) {
      <fieldset formGroupName="address">…</fieldset>
    }
    @case (2) {
      <fieldset formGroupName="plan">…</fieldset>
    }
  }
</form>
```

## Key points

- **Measured in the demo:**

  | Measured                                           | Result                                                                                        |
  | -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
  | Next on the empty first step                       | stays on step 1 (Account) · "Name is required." · "Email is required."                        |
  | Fill name and email, Next                          | step 2 (Address)                                                                              |
  | Then Back                                          | step 1 · name still "Naruto Uzumaki"                                                          |
  | On step 2 with nothing typed, the "3. Plan" button | disabled · `goTo(2)` keeps step 2                                                             |
  | Fill every step, tick the terms, Create account    | `POST api/users {"name":…,"email":…,"city":"Bengaluru","pin":"560001","plan":"pro"}` → user 9 |
  | On step 3 the PIN is cleared, then Create account  | jumped to step 2 (Address) · "PIN code is required." · 0 requests                             |
  | `form.getRawValue()` after steps 1 and 2           | `{"account":{…},"address":{…},"plan":{"plan":"pro","terms":false}}`                           |

- **One form, not three.** A group per step keeps the steps apart for validation, while the whole value, [[dirty|`dirty`]] and `valid` live in one place. Three separate forms need extra code to pass values between them.
- **`@switch` removes the other steps from the [[dom|DOM]], not from the form.** The controls keep their values and [[validator|validators]], so hidden steps still count in `form.valid`. That's why the submit check found the cleared PIN on step 2.
- **Validate on Next, not on Back,** and call `markAllAsTouched()` on the current group so its errors show.
- **Submit checks everything again:** data can change after a step was passed (here the PIN was cleared). Jump to the first broken step instead of showing a disabled button with no reason.
- **Map the form to the API shape** on submit: the nested groups are for the UI, so flatten them (`{ ...account, ...address }`) and leave out UI-only fields (`terms`).
- **Typed forms:** `NonNullableFormBuilder` gives each control a non-null type, so `getRawValue().account.name` is a `string`.
- Extras interviewers ask for: save a draft to storage between steps, put the step in the URL (`?step=2`) so Back in the browser works, and use a [[can-deactivate|`canDeactivate`]] [[route-guard|guard]] for unsaved changes (see that lesson).

## Say it like this

"I use one FormGroup with a nested group per step and a step signal for which one is shown. Next validates only the current group; Back never validates, and values stay because it's one form. The stepper opens a step only when all earlier steps are valid, and submit checks every group again and jumps to the first broken one. In the demo, Back kept the typed name, and clearing the PIN on step three made submit jump back to the address step with zero requests sent."
