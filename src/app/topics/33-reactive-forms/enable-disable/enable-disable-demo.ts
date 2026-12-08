import { Component, EnvironmentInjector, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { DeliveryForm } from './delivery-form';
import { DisabledAttr } from './disabled-attr';

/** A group with one required, empty field. */
function order() {
  return new FormGroup({
    name: new FormControl('Naruto'),
    phone: new FormControl('', Validators.required),
  });
}

/** Enable, disable and updateOn, live and measured. */
@Component({
  imports: [CaseList, DeliveryForm],
  selector: 'app-enable-disable-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './enable-disable-demo.html',
})
export default class EnableDisableDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'phone.disable()  // phone is required and empty',
      run: () => {
        const form = order();
        const before = form.status;
        form.controls.phone.disable();
        return `form ${before} → ${form.status} · phone ${form.controls.phone.status}, errors ${JSON.stringify(form.controls.phone.errors)} · value ${JSON.stringify(form.value)}`;
      },
    },
    {
      code: 'form.disable()  // every control',
      run: () => {
        const form = order();
        form.disable();
        return `form ${form.status} · valid ${form.valid}, invalid ${form.invalid} · value ${JSON.stringify(form.value)}`;
      },
    },
    {
      code: "phone.disable(); phone.setValue('99'); phone.enable()",
      run: () => {
        const form = order();
        form.controls.phone.disable();
        form.controls.phone.setValue('99');
        const disabledValue = form.controls.phone.value;
        form.controls.phone.enable();
        return `a disabled control still takes values: "${disabledValue}" · after enable ${form.status} ${JSON.stringify(form.value)}`;
      },
    },
    {
      code: "new FormControl({ value: 'x', disabled: true })",
      run: () => {
        const control = new FormControl({ value: 'x', disabled: true });
        return `value "${control.value}" · ${control.status}`;
      },
    },
    {
      code: '<input [formControl]="name" [disabled]="true" />',
      run: () =>
        measure(DisabledAttr, this.env, (box) => {
          const input = box.host.querySelector('input')!;
          return `control.disabled ${box.instance.name.disabled} · input.disabled ${input.disabled}`;
        }),
    },
    {
      code: "Mounted delivery form: type 'MG Road' in Address, don't leave",
      run: () =>
        measure(DeliveryForm, this.env, (box) => {
          const input = box.host.querySelector<HTMLInputElement>('#dl-address')!;
          input.value = 'MG Road';
          input.dispatchEvent(new Event('input'));
          const before = JSON.stringify(box.instance.form.controls.address.value);
          input.dispatchEvent(new Event('blur'));
          return `address before blur ${before} · after blur ${JSON.stringify(box.instance.form.controls.address.value)}`;
        }),
    },
    {
      code: 'Mounted delivery form: tick "This is a gift"',
      run: () =>
        measure(DeliveryForm, this.env, (box) => {
          const form = box.instance.form;
          const before = `${form.controls.message.status} ${JSON.stringify(form.value)}`;
          const gift = box.host.querySelector<HTMLInputElement>('input[type=checkbox]')!;
          gift.click();
          const input = box.host.querySelector<HTMLInputElement>('#dl-message')!;
          return `before: message ${before} · after: message ${form.controls.message.status}, input disabled ${input.disabled}, value ${JSON.stringify(form.value)}`;
        }),
    },
  ];
}
