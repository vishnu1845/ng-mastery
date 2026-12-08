import { Component } from '@angular/core';
import { FormArray, FormControl, FormGroup, FormRecord, UntypedFormGroup } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import './typed-checks'; // the type checks, compiled with every build

/** A fresh profile group, the same shape as typed-checks.ts. */
function newProfile() {
  return new FormGroup({
    name: new FormControl('Naruto', { nonNullable: true }),
    age: new FormControl<number | null>(30),
    tags: new FormArray([new FormControl('angular', { nonNullable: true })]),
  });
}

/** What the compiler infers (checked in typed-checks.ts on every build). */
const INFERRED = [
  ["new FormControl('Naruto', { nonNullable: true })", 'FormControl<string>'],
  ['new FormControl(30)', 'FormControl<number | null>'],
  ['form.value', 'Partial<{ name: string; age: number | null; tags: string[] }>'],
  ['form.value.name', 'string | undefined'],
  ['form.getRawValue()', '{ name: string; age: number | null; tags: string[] }'],
  ["fb.group({ city: 'Pune' }).controls.city", 'FormControl<string | null>'],
  ['new FormRecord({ email: new FormControl(true, …) })', 'FormRecord<FormControl<boolean>>'],
  ['new UntypedFormGroup(…).value, new FormControl().value', 'any'],
];

/** Typed forms: the types, then the runtime reasons behind them. */
@Component({
  imports: [CaseList],
  selector: 'app-typed-forms-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './typed-forms-demo.html',
})
export default class TypedFormsDemo {
  protected readonly inferred = INFERRED;

  protected readonly cases: Case[] = [
    {
      code: 'form.controls.age.disable(); form.value',
      run: () => {
        const form = newProfile();
        form.controls.age.disable();
        return `${JSON.stringify(form.value)} · age is missing: that's why value is Partial`;
      },
    },
    {
      code: 'form.controls.age.disable(); form.getRawValue()',
      run: () => {
        const form = newProfile();
        form.controls.age.disable();
        return JSON.stringify(form.getRawValue());
      },
    },
    {
      code: 'form.controls.name.reset()  // nonNullable',
      run: () => {
        const form = newProfile();
        form.controls.name.setValue('Goku');
        form.controls.name.reset();
        return `name ${JSON.stringify(form.controls.name.value)}`;
      },
    },
    {
      code: 'form.controls.age.reset()  // nullable',
      run: () => {
        const form = newProfile();
        form.controls.age.reset();
        return `age ${JSON.stringify(form.controls.age.value)}`;
      },
    },
    {
      code: "consents.addControl('sms', …); consents.removeControl('email')",
      run: () => {
        const consents = new FormRecord({ email: new FormControl(true, { nonNullable: true }) });
        consents.addControl('sms', new FormControl(false, { nonNullable: true }));
        const both = JSON.stringify(consents.value);
        consents.removeControl('email');
        return `after add ${both} · after remove ${JSON.stringify(consents.value)}`;
      },
    },
    {
      code: "new UntypedFormGroup({ x: … }).get('typo')?.value",
      run: () => {
        const untyped = new UntypedFormGroup({ x: new FormControl(1) });
        return `${untyped.get('typo')?.value}: no compile error, the typo shows up at runtime`;
      },
    },
  ];
}
