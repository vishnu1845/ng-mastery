import { Component, EnvironmentInjector, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { UsersCrud } from './users-crud';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const ASHA = { name: 'Asha', email: 'asha@pune.in', role: 'viewer' as const, city: 'Pune' };
const RAVI = { name: 'Ravi', email: 'ravi@goa.in', role: 'editor' as const, city: 'Goa' };

/** A users CRUD screen on the mock API, live and measured. */
@Component({
  imports: [CaseList, UsersCrud],
  selector: 'app-crud-form-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './crud-form-demo.html',
})
export default class CrudFormDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly fb = inject(NonNullableFormBuilder);

  private userForm() {
    return this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: this.fb.control<'viewer' | 'editor' | 'admin'>('viewer'),
      city: ['', Validators.required],
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'Edit Asha, change her name (touched, dirty), then open Ravi with patchValue(ravi)',
      run: () => {
        const form = this.userForm();
        form.patchValue(ASHA);
        form.controls.name.setValue('Asha B');
        form.controls.name.markAsTouched();
        form.controls.name.markAsDirty();
        form.patchValue(RAVI);
        return `name "${form.value.name}" · dirty ${form.dirty} · touched ${form.touched}: Ravi looks edited already`;
      },
    },
    {
      code: 'The same, but open Ravi with reset(ravi)',
      run: () => {
        const form = this.userForm();
        form.patchValue(ASHA);
        form.controls.name.setValue('Asha B');
        form.controls.name.markAsTouched();
        form.controls.name.markAsDirty();
        form.reset(RAVI);
        return `name "${form.value.name}" · dirty ${form.dirty} · touched ${form.touched}`;
      },
    },
    {
      code: 'Mounted: press Create user with the form empty',
      run: () =>
        measure(UsersCrud, this.env, async (box) => {
          await wait(600); // the list loads
          box.host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
          await box.settle();
          const crud = box.instance;
          return `requests ${JSON.stringify(crud.requests())} · touched ${crud.form.touched} · messages ${box.host.querySelectorAll('.field-error').length} · focus on ${document.activeElement?.id}`;
        }),
    },
    {
      code: 'Mounted: fill the form, Create user',
      run: () =>
        measure(UsersCrud, this.env, async (box) => {
          await wait(600);
          const crud = box.instance;
          const before = crud.users().length;
          crud.form.setValue({
            name: 'Meera',
            email: 'meera@nashik.in',
            role: 'editor',
            city: 'Nashik',
          });
          crud.save();
          const saving = crud.saving();
          await wait(600);
          return `saving while waiting ${saving} · ${crud.requests().at(-1)} · users ${before} → ${crud.users().length} · form after ${JSON.stringify(crud.form.value)} · "${crud.message()}"`;
        }),
    },
    {
      code: 'Mounted: edit the first user, rename, save with a forced 500',
      run: () =>
        measure(UsersCrud, this.env, async (box) => {
          await wait(600);
          const crud = box.instance;
          crud.edit(crud.users()[0]);
          crud.form.controls.name.setValue('Renamed');
          crud.form.controls.name.markAsDirty();
          crud.failNextSave.set(true);
          crud.save();
          await wait(600);
          return `${crud.requests().at(-1)} · form name still "${crud.form.value.name}", dirty ${crud.form.dirty} · "${crud.message()}"`;
        }),
    },
  ];
}
