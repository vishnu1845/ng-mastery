import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  FormRecord,
  UntypedFormGroup,
} from '@angular/forms';

// TYPE CHECKS: every line below is checked by the compiler on each build.
// `Equal<A, B>` is `true` only when the two types are exactly the same.
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

export const profile = new FormGroup({
  name: new FormControl('Naruto', { nonNullable: true }),
  age: new FormControl(30),
  tags: new FormArray([new FormControl('angular', { nonNullable: true })]),
});

// INFERRED FROM THE START VALUES
export const nameValue: Equal<typeof profile.controls.name.value, string> = true;
export const ageValue: Equal<typeof profile.controls.age.value, number | null> = true;

// .value IS PARTIAL (disabled controls are left out), getRawValue() IS COMPLETE
export const groupValue: Equal<
  typeof profile.value,
  Partial<{ name: string; age: number | null; tags: string[] }>
> = true;
export const rawValue: Equal<
  ReturnType<typeof profile.getRawValue>,
  { name: string; age: number | null; tags: string[] }
> = true;

// FORMBUILDER: plain values become FormControl<T | null> unless you use fb.nonNullable
export const built = new FormBuilder().group({ city: 'Pune', count: [1] });
export const builtCity: Equal<typeof built.controls.city.value, string | null> = true;
export const builtCount: Equal<typeof built.controls.count.value, number | null> = true;

// FORMRECORD: any keys, one control type
export const consents = new FormRecord({ email: new FormControl(true, { nonNullable: true }) });
export const recordValue: Equal<typeof consents.value, Partial<Record<string, boolean>>> = true;

// THE ESCAPE HATCHES: any
/* eslint-disable @typescript-eslint/no-explicit-any */
export const untyped: Equal<typeof UntypedFormGroup.prototype.value, any> = true;
export const noStartValue: Equal<typeof FormControl.prototype.value, any> = true;
/* eslint-enable @typescript-eslint/no-explicit-any */

// MISTAKES THE COMPILER CATCHES
export function mistakes(): void {
  // @ts-expect-error a number into a string control
  profile.controls.name.setValue(5);
  // @ts-expect-error a nonNullable control refuses null
  profile.controls.name.setValue(null);
  // @ts-expect-error a typo in a control name
  void profile.controls.nmae;
  // @ts-expect-error setValue needs every key
  profile.setValue({ name: 'Goku' });
  profile.patchValue({ age: 31 }); // patchValue takes any subset
}
