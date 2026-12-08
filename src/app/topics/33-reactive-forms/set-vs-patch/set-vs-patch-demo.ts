import { Component } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { UserEdit } from './user-edit';

// THE FORM: an edit form for a user
function userForm() {
  return new FormGroup({
    name: new FormControl('Naruto', { nonNullable: true }),
    email: new FormControl('naruto@example.dev', { nonNullable: true }),
    role: new FormControl('viewer', { nonNullable: true }),
  });
}

/** Counts valueChanges while `run` changes the form. */
function countChanges(run: (form: ReturnType<typeof userForm>) => void): string {
  const form = userForm();
  let changes = 0;
  form.valueChanges.subscribe(() => changes++);
  run(form);
  return `value ${JSON.stringify(form.value)} · valueChanges fired ${changes}×`;
}

/** setValue, patchValue, value and getRawValue, measured. */
@Component({
  imports: [CaseList, UserEdit],
  selector: 'app-set-vs-patch-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './set-vs-patch-demo.html',
})
export default class SetVsPatchDemo {
  protected readonly cases: Case[] = [
    {
      code: "form.setValue({ name: 'Goku', email: 'goku@example.dev', role: 'admin' })",
      run: () =>
        countChanges((f) => f.setValue({ name: 'Goku', email: 'goku@example.dev', role: 'admin' })),
    },
    {
      code: "form.setValue({ name: 'Goku' })  // keys missing",
      run: () => countChanges((f) => f.setValue({ name: 'Goku' } as never)),
    },
    {
      code: 'form.setValue({ …all three, id: 7 })  // an extra key',
      run: () =>
        countChanges((f) =>
          f.setValue({ name: 'Goku', email: 'goku@example.dev', role: 'admin', id: 7 } as never),
        ),
    },
    {
      code: "form.patchValue({ name: 'Goku' })",
      run: () => countChanges((f) => f.patchValue({ name: 'Goku' })),
    },
    {
      code: "form.patchValue({ name: 'Goku', id: 7 })  // a server object with more fields",
      run: () => countChanges((f) => f.patchValue({ name: 'Goku', id: 7 } as never)),
    },
    {
      code: "form.patchValue({ name: 'Goku' }, { emitEvent: false })",
      run: () => countChanges((f) => f.patchValue({ name: 'Goku' }, { emitEvent: false })),
    },
    {
      code: 'form.controls.email.disable(); form.value vs form.getRawValue()',
      run: () => {
        const form = userForm();
        form.controls.email.disable();
        return `value ${JSON.stringify(form.value)} · getRawValue() ${JSON.stringify(form.getRawValue())}`;
      },
    },
    {
      code: "form.patchValue({ name: 'Goku' }); form.dirty",
      run: () => {
        const form = userForm();
        form.patchValue({ name: 'Goku' });
        return `dirty ${form.dirty} (only the user makes a form dirty)`;
      },
    },
  ];
}
