import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// A SIMPLE VALIDATOR: a function that takes the control and returns errors or null
export function noSpaces(control: AbstractControl<string | null>): ValidationErrors | null {
  return /\s/.test(control.value ?? '') ? { noSpaces: 'Use no spaces.' } : null;
}

// A FACTORY: takes settings, returns a validator
export function forbiddenNames(names: string[]): ValidatorFn {
  const blocked = names.map((name) => name.toLowerCase());
  return (control: AbstractControl<string | null>) => {
    const value = (control.value ?? '').toLowerCase();
    return blocked.includes(value) ? { forbidden: `"${control.value}" is reserved.` } : null;
  };
}

// LEAVE EMPTY VALUES TO `required`, so one empty field shows one message
export function startsWithLetter(control: AbstractControl<string | null>): ValidationErrors | null {
  const value = control.value ?? '';
  if (!value) return null;
  return /^[a-z]/i.test(value) ? null : { startsWithLetter: 'Start with a letter.' };
}
