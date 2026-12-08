import { Component, EnvironmentInjector, inject } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../_shared/mount';
import { ResetForm } from './reset-form';

/** Submits with Name empty, fills both fields, runs `reset`, and reports. */
function afterSubmitThen(
  env: EnvironmentInjector,
  reset: (box: Mounted<ResetForm>, f: NgForm) => void,
) {
  return measure(ResetForm, env, async (box) => {
    await box.settle();
    const form = box.host.querySelector('form')!;
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await box.type('#rs-name', 'Goku');
    await box.type('#rs-city', 'Goa');
    const f = box.instance.ngForm();
    reset(box, f);
    await box.settle();
    return `f.value ${JSON.stringify(f.value)} · name() ${JSON.stringify(box.instance.name())} · submitted ${f.submitted} · touched ${f.touched} · dirty ${f.dirty} · form classes ${box.classes('form')}`;
  });
}

/** reset(), resetForm() and the reset button, live and measured. */
@Component({
  imports: [CaseList, ResetForm],
  selector: 'app-reset-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './reset-demo.html',
})
export default class ResetDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    { code: 'f.reset()', run: () => afterSubmitThen(this.env, (_, f) => f.reset()) },
    { code: 'f.resetForm()', run: () => afterSubmitThen(this.env, (_, f) => f.resetForm()) },
    {
      code: "f.resetForm({ name: 'Naruto', city: 'Pune' })",
      run: () => afterSubmitThen(this.env, (_, f) => f.resetForm({ name: 'Naruto', city: 'Pune' })),
    },
    {
      code: '<button type="reset"> (a native reset event)',
      run: () =>
        afterSubmitThen(this.env, (box) =>
          box.host.querySelector('form')!.dispatchEvent(new Event('reset')),
        ),
    },
  ];
}
