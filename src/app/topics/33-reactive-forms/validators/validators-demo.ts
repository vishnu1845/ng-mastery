import { Component } from '@angular/core';
import { FormControl, ValidatorFn, Validators } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { BusinessForm } from './business-form';

/** The errors one validator gives for one value. */
function check(validator: ValidatorFn, value: unknown): string {
  return `errors ${JSON.stringify(new FormControl(value, validator).errors)}`;
}

/** The built-in Validators, and changing validators at runtime, measured. */
@Component({
  imports: [CaseList, BusinessForm],
  selector: 'app-validators-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './validators-demo.html',
})
export default class ValidatorsDemo {
  protected readonly builtIn: Case[] = [
    { code: "Validators.required, '   '", run: () => check(Validators.required, '   ') },
    { code: 'Validators.required, false', run: () => check(Validators.required, false) },
    { code: 'Validators.required, [] (an empty array)', run: () => check(Validators.required, []) },
    { code: 'Validators.requiredTrue, false', run: () => check(Validators.requiredTrue, false) },
    {
      code: "Validators.minLength(3), ['a', 'b']  // an array",
      run: () => check(Validators.minLength(3), ['a', 'b']),
    },
    {
      code: 'Validators.minLength(3), 12  // a number',
      run: () => check(Validators.minLength(3), 12),
    },
    {
      code: "Validators.pattern('[A-Z]{3}'), 'ABCD'  // a string",
      run: () => check(Validators.pattern('[A-Z]{3}'), 'ABCD'),
    },
    {
      code: "Validators.pattern(/[A-Z]{3}/), 'ABCD'  // a RegExp",
      run: () => check(Validators.pattern(/[A-Z]{3}/), 'ABCD'),
    },
    { code: "Validators.min(18), '17'  // a string", run: () => check(Validators.min(18), '17') },
    { code: "Validators.min(18), ''", run: () => check(Validators.min(18), '') },
    {
      code: "Validators.email, 'naruto@example'",
      run: () => check(Validators.email, 'naruto@example'),
    },
    {
      code: "Validators.compose([required, minLength(3)]), ''",
      run: () => check(Validators.compose([Validators.required, Validators.minLength(3)])!, ''),
    },
    {
      code: "[Validators.required, Validators.minLength(3)], 'ab'  // all errors at once?",
      run: () => {
        const control = new FormControl('ab', [
          Validators.required,
          Validators.minLength(3),
          Validators.pattern('[0-9]+'),
        ]);
        return `errors ${JSON.stringify(control.errors)}`;
      },
    },
  ];

  protected readonly runtime: Case[] = [
    {
      code: "control.addValidators(Validators.required)  // value ''",
      run: () => {
        const control = new FormControl('');
        control.addValidators(Validators.required);
        const before = control.status;
        control.updateValueAndValidity();
        return `status right after ${before} · after updateValueAndValidity() ${control.status}`;
      },
    },
    {
      code: 'control.removeValidators(Validators.minLength(3))  // added as minLength(3)',
      run: () => {
        const control = new FormControl('ab', Validators.minLength(3));
        control.removeValidators(Validators.minLength(3));
        control.updateValueAndValidity();
        return `hasValidator ${control.hasValidator(Validators.minLength(3))} · still ${control.status} ${JSON.stringify(control.errors)}`;
      },
    },
    {
      code: 'const min3 = Validators.minLength(3); … control.removeValidators(min3)',
      run: () => {
        const min3 = Validators.minLength(3);
        const control = new FormControl('ab', min3);
        const had = control.hasValidator(min3);
        control.removeValidators(min3);
        control.updateValueAndValidity();
        return `hasValidator before ${had} · after removing ${control.status}`;
      },
    },
    {
      code: 'control.hasValidator(Validators.required)',
      run: () => {
        const control = new FormControl('', [Validators.required, Validators.email]);
        return `hasValidator(required) ${control.hasValidator(Validators.required)} · hasValidator(email) ${control.hasValidator(Validators.email)}`;
      },
    },
    {
      code: 'control.setValidators(Validators.email)  // had required',
      run: () => {
        const control = new FormControl('', Validators.required);
        control.setValidators(Validators.email);
        control.updateValueAndValidity();
        return `required gone: ${!control.hasValidator(Validators.required)} · ${control.status}`;
      },
    },
  ];
}
