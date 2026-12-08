import { Component, effect, input, signal } from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';

// A CONTROL THAT ALSO VALIDATES ITSELF: NG_VALUE_ACCESSOR + NG_VALIDATORS on the same component
@Component({
  selector: 'app-quantity-stepper',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: QuantityStepper, multi: true },
    { provide: NG_VALIDATORS, useExisting: QuantityStepper, multi: true },
  ],
  template: `
    <div class="stepper" role="group" [attr.aria-label]="label()">
      <button
        type="button"
        class="btn"
        [disabled]="disabled() || value() <= min()"
        (click)="change(-1)"
        aria-label="Less"
      >
        −
      </button>
      <output class="mono count" aria-live="polite">{{ value() }}</output>
      <button
        type="button"
        class="btn"
        [disabled]="disabled() || value() >= max()"
        (click)="change(1)"
        aria-label="More"
      >
        +
      </button>
    </div>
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
export class QuantityStepper implements ControlValueAccessor, Validator {
  readonly label = input('Quantity');
  readonly min = input(1);
  readonly max = input(10);
  protected readonly value = signal(0);
  protected readonly disabled = signal(false);
  private onChange: (value: number) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private onValidatorChange: () => void = () => undefined;

  constructor() {
    // NEW LIMITS → ASK THE FORM TO VALIDATE AGAIN
    effect(() => {
      this.min();
      this.max();
      this.onValidatorChange();
    });
  }

  // CONTROLVALUEACCESSOR
  writeValue(value: number | null): void {
    this.value.set(value ?? 0);
  }
  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  // VALIDATOR: the control knows its own limits, so every form gets the same rule
  validate(control: AbstractControl<number | null>): ValidationErrors | null {
    const value = control.value ?? 0;
    if (value < this.min()) return { min: { min: this.min(), actual: value } };
    if (value > this.max()) return { max: { max: this.max(), actual: value } };
    return null;
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  protected change(step: number): void {
    this.value.update((value) => value + step);
    this.onChange(this.value());
    this.onTouched();
  }
}
