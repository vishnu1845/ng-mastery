import { Component, EnvironmentInjector, inject, Type } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../_shared/mount';
import { CheckoutForm } from './checkout-form';
import { ParentBroken, ParentFixed } from './parent-forms';

/** Mounts a parent form, counts console warnings, and reports the form's value and validity. */
async function formWithChild(
  type: Type<{ ngForm: () => NgForm }>,
  env: EnvironmentInjector,
): Promise<string> {
  const warn = console.warn;
  let warnings = 0;
  console.warn = (...args: unknown[]) => {
    warnings++;
    warn(...args);
  };
  try {
    return await measure(type, env, async (box) => {
      await box.settle();
      const form = box.instance.ngForm();
      return `f.value ${JSON.stringify(form.value)} · f.valid ${form.valid} · console warnings: ${warnings}`;
    });
  } finally {
    console.warn = warn;
  }
}

/** ngModelGroup live, then the child-component trap measured. */
@Component({
  imports: [CaseList, CheckoutForm],
  selector: 'app-model-group-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './model-group-demo.html',
})
export default class ModelGroupDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: "Checkout: fill name and city, PIN '4110', read the form and the group",
      run: () =>
        measure(CheckoutForm, this.env, async (box) => {
          await box.settle();
          await box.type('#co-name', 'Naruto');
          await box.type('#co-city', 'Pune');
          await box.type('#co-pin', '4110');
          const form = box.instance.ngForm();
          const group = form.form.get('address');
          return `f.value ${JSON.stringify(form.value)} · f.valid ${form.valid} · address valid ${group?.valid} · f.form.get('address.pin').errors ${JSON.stringify(form.form.get('address.pin')?.errors)}`;
        }),
    },
    {
      code: '<form><input name="name" ngModel /><app-address-fields /></form>  // ngModel inside the child',
      run: () => formWithChild(ParentBroken, this.env),
    },
    {
      code: 'The same, child with viewProviders: [{ provide: ControlContainer, useExisting: NgForm }]',
      run: () => formWithChild(ParentFixed, this.env),
    },
  ];
}
