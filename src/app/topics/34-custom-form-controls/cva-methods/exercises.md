# Fix: The stars that never reach the form

You click three stars, and the form still says 0. The control writes only its own signal. Tell the **form** too.

## Code

```ts
import { Component, forwardRef, signal } from '@angular/core';
import {
  ControlValueAccessor,
  FormControl,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';

@Component({
  selector: 'app-stars',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Stars), multi: true }],
  template: `
    @for (star of [1, 2, 3]; track star) {
      <button type="button" (click)="pick(star)">{{ star }}</button>
    }
  `,
})
export class Stars implements ControlValueAccessor {
  protected readonly value = signal(0);
  private onChange = (value: number) => {};

  pick(stars: number) {
    this.value.set(stars);
  }

  writeValue(value: number) {
    this.value.set(value);
  }
  registerOnChange(onChange: (value: number) => void) {
    this.onChange = onChange;
  }
  registerOnTouched() {}
}

@Component({
  selector: 'app-root',
  imports: [Stars, ReactiveFormsModule],
  template: `
    <app-stars [formControl]="rating" />
    <p>Form: {{ rating.value }}</p>
  `,
})
export class App {
  rating = new FormControl(0);
}
```

## Solution

```ts
import { Component, forwardRef, signal } from '@angular/core';
import {
  ControlValueAccessor,
  FormControl,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';

@Component({
  selector: 'app-stars',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Stars), multi: true }],
  template: `
    @for (star of [1, 2, 3]; track star) {
      <button type="button" (click)="pick(star)">{{ star }}</button>
    }
  `,
})
export class Stars implements ControlValueAccessor {
  protected readonly value = signal(0);
  private onChange = (value: number) => {};

  pick(stars: number) {
    this.value.set(stars);
    this.onChange(stars);
  }

  writeValue(value: number) {
    this.value.set(value);
  }
  registerOnChange(onChange: (value: number) => void) {
    this.onChange = onChange;
  }
  registerOnTouched() {}
}

@Component({
  selector: 'app-root',
  imports: [Stars, ReactiveFormsModule],
  template: `
    <app-stars [formControl]="rating" />
    <p>Form: {{ rating.value }}</p>
  `,
})
export class App {
  rating = new FormControl(0);
}
```

## Checks

- The form gets the new value | see "Form: 0" | click "3" | see "Form: 3"

## Hint

The form gave you a function in `registerOnChange`. It is waiting to be called.

## Why

`writeValue` is the way **in**: the form tells the control. `onChange` is the way **out**: the control tells the form. Forgetting the second one is the classic mistake, because the control itself looks fine.
