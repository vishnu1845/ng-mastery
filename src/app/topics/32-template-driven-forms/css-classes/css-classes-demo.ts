import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../_shared/mount';
import { ClassesForm } from './classes-form';

/** The ng-* classes on the input, the fieldset and the form. */
function classes(box: Mounted<ClassesForm>): string {
  return `input: ${box.classes('input')} | fieldset: ${box.classes('fieldset')} | form: ${box.classes('form')}`;
}

function after(env: EnvironmentInjector, steps: (box: Mounted<ClassesForm>) => Promise<void>) {
  return measure(ClassesForm, env, async (box) => {
    await box.settle();
    await steps(box);
    return classes(box);
  });
}

/** Angular's state classes, live and measured. */
@Component({
  imports: [CaseList, ClassesForm],
  selector: 'app-css-classes-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './css-classes-demo.html',
})
export default class CssClassesDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    { code: 'On load', run: () => after(this.env, (box) => box.settle()) },
    {
      code: 'Leave the empty input (blur)',
      run: () => after(this.env, (box) => box.blur('#cl-email')),
    },
    {
      code: "Type 'naruto@example.dev'",
      run: () => after(this.env, (box) => box.type('#cl-email', 'naruto@example.dev')),
    },
    {
      code: 'Press Submit with the input empty',
      run: () =>
        after(this.env, async (box) => {
          box.host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
          await box.settle();
        }),
    },
    {
      code: 'Disable the input',
      run: () =>
        after(this.env, async (box) => {
          box.instance.off.set(true);
          box.ref.changeDetectorRef.detectChanges();
          await box.settle();
        }),
    },
  ];
}
