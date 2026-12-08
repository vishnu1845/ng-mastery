import { Component, inject } from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  NgControl,
  ReactiveFormsModule,
  FormControl,
} from '@angular/forms';

// BROKEN: provides NG_VALUE_ACCESSOR *and* injects NgControl
@Component({
  selector: 'app-circular-stepper',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: CircularStepper, multi: true }],
  template: `<span>?</span>`,
})
export class CircularStepper implements ControlValueAccessor {
  protected readonly ngControl = inject(NgControl);
  writeValue(): void {
    // not needed for this example
  }
  registerOnChange(): void {
    // not needed for this example
  }
  registerOnTouched(): void {
    // not needed for this example
  }
}

@Component({
  selector: 'app-circular-host',
  imports: [ReactiveFormsModule, CircularStepper],
  template: `<app-circular-stepper [formControl]="guests" />`,
})
export class CircularHost {
  readonly guests = new FormControl(2);
}
