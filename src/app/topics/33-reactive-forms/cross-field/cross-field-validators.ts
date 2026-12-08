import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// A GROUP VALIDATOR: it gets the group, so it can compare its controls
export function matching(first: string, second: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const a = group.get(first)?.value;
    const b = group.get(second)?.value;
    if (!a || !b) return null; // `required` reports empty fields
    return a === b ? null : { mismatch: "The passwords don't match." };
  };
}

// ANOTHER COMMON ONE: an end date after a start date
export function dateRange(group: AbstractControl): ValidationErrors | null {
  const from = group.get('from')?.value as string | null;
  const to = group.get('to')?.value as string | null;
  if (!from || !to) return null;
  return to >= from ? null : { dateRange: 'The end date is before the start date.' };
}
