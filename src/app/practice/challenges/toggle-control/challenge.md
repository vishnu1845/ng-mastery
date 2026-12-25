## Task

`app-toggle` looks fine, but forms don't know it. Make it a real form control with **ControlValueAccessor**, so `formControlName` works on it: the form's value sets the switch, a click changes the form's value, and a disabled control disables the switch.

## Starter

```ts
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-toggle',
  template: `
    <button type="button" role="switch" aria-label="Notifications" [attr.aria-checked]="on()">
      {{ on() ? 'On' : 'Off' }}
    </button>
  `,
})
export class Toggle {
  readonly on = signal(false);
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, Toggle],
  template: `
    <form [formGroup]="form">
      <app-toggle />
    </form>
    <p>Value: {{ form.value.notify }}</p>
    <button (click)="form.controls.notify.setValue(false)">Turn off from outside</button>
    <button (click)="form.controls.notify.disable()">Lock</button>
  `,
})
export class App {
  readonly form = new FormGroup({ notify: new FormControl(true, { nonNullable: true }) });
}
```

## Solution

```ts
import { Component, forwardRef, signal } from '@angular/core';
import {
  ControlValueAccessor,
  FormControl,
  FormGroup,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';

@Component({
  selector: 'app-toggle',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Toggle), multi: true }],
  template: `
    <button
      type="button"
      role="switch"
      aria-label="Notifications"
      [attr.aria-checked]="on()"
      [disabled]="disabled()"
      (click)="toggle()"
      (blur)="onTouched()"
    >
      {{ on() ? 'On' : 'Off' }}
    </button>
  `,
})
export class Toggle implements ControlValueAccessor {
  readonly on = signal(false);
  readonly disabled = signal(false);
  private onChange: (value: boolean) => void = () => undefined;
  onTouched: () => void = () => undefined;

  toggle(): void {
    this.on.update((on) => !on);
    this.onChange(this.on());
  }

  writeValue(value: boolean): void {
    this.on.set(!!value);
  }

  registerOnChange(change: (value: boolean) => void): void {
    this.onChange = change;
  }

  registerOnTouched(touched: () => void): void {
    this.onTouched = touched;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, Toggle],
  template: `
    <form [formGroup]="form">
      <app-toggle formControlName="notify" />
    </form>
    <p>Value: {{ form.value.notify }}</p>
    <button (click)="form.controls.notify.setValue(false)">Turn off from outside</button>
    <button (click)="form.controls.notify.disable()">Lock</button>
  `,
})
export class App {
  readonly form = new FormGroup({ notify: new FormControl(true, { nonNullable: true }) });
}
```

## Hints

1. The form finds your component through a provider: `{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Toggle), multi: true }`.
2. Four methods: `writeValue()` (from the form to the switch), `registerOnChange()` (keep the function and call it when the user clicks), `registerOnTouched()` and `setDisabledState()`.
3. Call `onChange` only for the user's clicks, never inside `writeValue()`. And put `formControlName="notify"` on the element.

## Why it works

A ControlValueAccessor is a translator between Angular forms and your component. The form speaks through `writeValue` and `setDisabledState`; you answer through the two functions it registered. In Signal Forms the same job needs only a `value = model()`.
