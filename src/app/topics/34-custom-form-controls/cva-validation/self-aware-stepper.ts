import { Component, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';

// THE OTHER WAY TO CONNECT: inject the NgControl and become its value accessor.
// No NG_VALUE_ACCESSOR provider, and the control can read its own errors and touched state.
@Component({
  selector: 'app-self-aware-stepper',
  imports: [FieldErrors],
  template: `
    <div class="stepper" role="group" [attr.aria-label]="label()">
      <button type="button" class="btn" (click)="change(-1)" aria-label="Less">−</button>
      <output class="mono count">{{ value() }}</output>
      <button type="button" class="btn" (click)="change(1)" aria-label="More">+</button>
    </div>
    <!-- ITS OWN MESSAGES: it can see the form control -->
    <app-field-errors
      [id]="label() + '-errors'"
      [label]="label()"
      [errors]="ngControl?.errors"
      [show]="!!ngControl?.touched"
    />
  `,
  styles: `
    .stepper {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
    }
    .count {
      min-width: 2.5ch;
      text-align: center;
    }
  `,
})
export class SelfAwareStepper implements ControlValueAccessor {
  readonly label = input('Guests');
  protected readonly ngControl = inject(NgControl, { self: true, optional: true });
  protected readonly value = signal(0);
  private onChange: (value: number) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this; // instead of NG_VALUE_ACCESSOR
  }

  writeValue(value: number | null): void {
    this.value.set(value ?? 0);
  }
  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  protected change(step: number): void {
    this.value.update((value) => value + step);
    this.onChange(this.value());
    this.onTouched();
  }
}
