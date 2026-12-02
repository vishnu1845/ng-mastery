import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../_shared/mount';
import { StatesForm } from './states-form';

/** valid / touched / dirty of the field, plus the form's value. */
function states(box: Mounted<StatesForm>): string {
  const field = box.instance.field();
  const form = box.instance.ngForm();
  return `${field.status} · touched ${field.touched} · dirty ${field.dirty} · f.value ${JSON.stringify(form.value)} · f.submitted ${form.submitted}`;
}

/** Runs steps on a fresh form and reports the states at the end. */
function after(env: EnvironmentInjector, steps: (box: Mounted<StatesForm>) => Promise<void>) {
  return measure(StatesForm, env, async (box) => {
    await box.settle();
    await steps(box);
    return states(box);
  });
}

/** One field's states, live and measured step by step. */
@Component({
  imports: [CaseList, StatesForm],
  selector: 'app-control-states-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './control-states-demo.html',
})
export default class ControlStatesDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    { code: 'Nothing yet', run: () => after(this.env, (box) => box.settle()) },
    {
      code: 'Focus the field',
      run: () =>
        after(this.env, async (box) => {
          box.host.querySelector<HTMLInputElement>('#st-name')!.focus();
          await box.settle();
        }),
    },
    {
      code: 'Focus, then leave it (blur)',
      run: () =>
        after(this.env, async (box) => {
          box.host.querySelector<HTMLInputElement>('#st-name')!.focus();
          await box.blur('#st-name');
        }),
    },
    {
      code: "Type 'a', then delete it",
      run: () =>
        after(this.env, async (box) => {
          await box.type('#st-name', 'a');
          await box.type('#st-name', '');
        }),
    },
    {
      code: "name.set('Ravi') from code",
      run: () =>
        after(this.env, async (box) => {
          box.instance.name.set('Ravi');
          box.ref.changeDetectorRef.detectChanges();
          await box.settle();
        }),
    },
    {
      code: 'Press Submit with the field empty',
      run: () =>
        after(this.env, async (box) => {
          box.host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
          await box.settle();
        }),
    },
    {
      code: 'Disable it ([disabled]="true")',
      run: () =>
        after(this.env, async (box) => {
          box.instance.off.set(true);
          box.ref.changeDetectorRef.detectChanges();
          await box.settle();
        }),
    },
  ];
}
