import { Component } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { UsernameForm } from './username-form';
import { forbiddenNames, noSpaces, startsWithLetter } from './username-validators';

/** The username control with one value. */
function username(value: string): FormControl<string> {
  return new FormControl(value, {
    nonNullable: true,
    validators: [
      Validators.required,
      noSpaces,
      startsWithLetter,
      forbiddenNames(['admin', 'root']),
    ],
  });
}

/** A simple validator and a factory, live and measured. */
@Component({
  imports: [CaseList, UsernameForm],
  selector: 'app-custom-validators-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './custom-validators-demo.html',
})
export default class CustomValidatorsDemo {
  protected readonly cases: Case[] = [
    { code: "username(''): errors", run: () => JSON.stringify(username('').errors) },
    {
      code: "username('naruto p'): errors",
      run: () => JSON.stringify(username('naruto p').errors),
    },
    { code: "username('ADMIN'): errors", run: () => JSON.stringify(username('ADMIN').errors) },
    { code: "username('9 lives'): errors", run: () => JSON.stringify(username('9 lives').errors) },
    {
      code: "username('9 lives').hasError('noSpaces'), getError('noSpaces')",
      run: () => {
        const control = username('9 lives');
        return `${control.hasError('noSpaces')} · "${control.getError('noSpaces')}"`;
      },
    },
    {
      code: "forbiddenNames(['admin']) === forbiddenNames(['admin'])",
      run: () =>
        `${forbiddenNames(['admin']) === forbiddenNames(['admin'])}: each call makes a new function`,
    },
    {
      code: 'A validator that throws: control.setValue(…)',
      run: () => {
        const control = new FormControl('ok', () => {
          throw new Error('validator crashed');
        });
        return `never reached ${control.status}`;
      },
    },
  ];
}
