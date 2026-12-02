import { Directive } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

// A SYNC VALIDATOR DIRECTIVE: register yourself in NG_VALIDATORS, and ngModel on the same element uses you
@Directive({
  selector: '[appNoSpaces]',
  providers: [{ provide: NG_VALIDATORS, useExisting: NoSpaces, multi: true }],
})
export class NoSpaces implements Validator {
  validate(control: AbstractControl<string | null>): ValidationErrors | null {
    return /\s/.test(control.value ?? '') ? { noSpaces: 'Use no spaces.' } : null;
  }
}
