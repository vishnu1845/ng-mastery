import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { matching } from './cross-field-validators';
import { PasswordForm } from './password-form';

/** Cross-field validators: where the error lives, measured. */
@Component({
  imports: [CaseList, PasswordForm],
  selector: 'app-cross-field-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './cross-field-demo.html',
})
export default class CrossFieldDemo {
  private readonly fb = inject(NonNullableFormBuilder);

  private passwords(password: string, confirm: string) {
    return this.fb.group(
      { password: [password, Validators.required], confirm: [confirm, Validators.required] },
      { validators: matching('password', 'confirm') },
    );
  }

  protected readonly cases: Case[] = [
    {
      code: "passwords('secret1', 'secret2'): group errors, confirm errors, valid",
      run: () => {
        const form = this.passwords('secret1', 'secret2');
        return `group ${JSON.stringify(form.errors)} · confirm ${JSON.stringify(form.controls.confirm.errors)} · form valid ${form.valid}`;
      },
    },
    {
      code: "passwords('secret1', ''): only required reports",
      run: () => {
        const form = this.passwords('secret1', '');
        return `group ${JSON.stringify(form.errors)} · confirm ${JSON.stringify(form.controls.confirm.errors)}`;
      },
    },
    {
      code: "Fix it by typing in password: setValue('secret2')",
      run: () => {
        const form = this.passwords('secret1', 'secret2');
        form.controls.password.setValue('secret2');
        return `group ${JSON.stringify(form.errors)} · valid ${form.valid}`;
      },
    },
    {
      code: 'The old trick: confirm.setErrors({ mismatch: true }), then the user types in confirm',
      run: () => {
        const form = this.passwords('secret1', 'secret2');
        form.controls.confirm.setErrors({ mismatch: true });
        const set = JSON.stringify(form.controls.confirm.errors);
        form.controls.confirm.setValue('secret3');
        return `after setErrors ${set} · after typing ${JSON.stringify(form.controls.confirm.errors)} (wiped by its own validation)`;
      },
    },
    {
      code: 'The validator put on a control instead: new FormControl(…, matching(…))',
      run: () => {
        const form = new FormGroup({
          password: new FormControl('secret1'),
          confirm: new FormControl('secret2', matching('password', 'confirm')),
        });
        return `confirm errors ${JSON.stringify(form.controls.confirm.errors)}: a control can't see its siblings with get()`;
      },
    },
  ];
}
