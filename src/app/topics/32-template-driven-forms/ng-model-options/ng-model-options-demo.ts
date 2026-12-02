import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../_shared/mount';
import { UpdateOnForm } from './update-on-form';

const typeAll = async (box: Mounted<UpdateOnForm>) => {
  for (const id of ['#uo-change', '#uo-blur', '#uo-submit']) await box.type(id, 'abc');
};

function after(env: EnvironmentInjector, steps: (box: Mounted<UpdateOnForm>) => Promise<void>) {
  return measure(UpdateOnForm, env, async (box) => {
    await box.settle();
    await steps(box);
    return box.instance.report();
  });
}

/** The three updateOn modes side by side. */
@Component({
  imports: [CaseList, UpdateOnForm],
  selector: 'app-ng-model-options-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './ng-model-options-demo.html',
})
export default class NgModelOptionsDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    { code: "Type 'abc' in all three", run: () => after(this.env, typeAll) },
    {
      code: "Type 'abc' in all three, then leave each one (blur)",
      run: () =>
        after(this.env, async (box) => {
          await typeAll(box);
          for (const id of ['#uo-change', '#uo-blur', '#uo-submit']) await box.blur(id);
        }),
    },
    {
      code: "Type 'abc' in all three, then submit",
      run: () =>
        after(this.env, async (box) => {
          await typeAll(box);
          box.host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
          await box.settle();
        }),
    },
  ];
}
