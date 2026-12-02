import { Directive } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

// A CROSS-FIELD VALIDATOR: put it on the ngModelGroup, so it sees both fields
@Directive({
  selector: '[appPasswordsMatch]',
  providers: [{ provide: NG_VALIDATORS, useExisting: PasswordsMatch, multi: true }],
})
export class PasswordsMatch implements Validator {
  validate(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirm = group.get('confirm')?.value;
    if (!password || !confirm) return null; // "required" reports empty fields
    return password === confirm ? null : { mismatch: "The passwords don't match." };
  }
}
