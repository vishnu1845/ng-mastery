import { Component, EnvironmentInjector, inject } from '@angular/core';
import { FormArray, FormControl } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { PhonesForm } from './phones-form';

/** ['a', 'b', 'c'] as a FormArray of string controls. */
function letters(): FormArray<FormControl<string>> {
  return new FormArray(['a', 'b', 'c'].map((v) => new FormControl(v, { nonNullable: true })));
}

/** FormArray operations and the patchValue trap, measured. */
@Component({
  imports: [CaseList, PhonesForm],
  selector: 'app-form-array-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './form-array-demo.html',
})
export default class FormArrayDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: "push('d'), insert(0, 'z'), removeAt(2)",
      run: () => {
        const array = letters();
        array.push(new FormControl('d', { nonNullable: true }));
        array.insert(0, new FormControl('z', { nonNullable: true }));
        array.removeAt(2);
        return `${JSON.stringify(array.value)} · length ${array.length}`;
      },
    },
    {
      code: "patchValue(['x', 'y', 'z', 'w', 'v'])  // more values than controls",
      run: () => {
        const array = letters();
        array.patchValue(['x', 'y', 'z', 'w', 'v']);
        return `${JSON.stringify(array.value)}: the extra values are dropped`;
      },
    },
    {
      code: "patchValue(['x'])  // fewer values",
      run: () => {
        const array = letters();
        array.patchValue(['x']);
        return JSON.stringify(array.value);
      },
    },
    {
      code: "setValue(['x'])",
      run: () => {
        const array = letters();
        array.setValue(['x']);
        return JSON.stringify(array.value);
      },
    },
    {
      code: 'reset()',
      run: () => {
        const array = letters();
        array.at(0).setValue('changed');
        array.reset();
        return `${JSON.stringify(array.value)} · length ${array.length}: reset keeps every control`;
      },
    },
    {
      code: "clear(), then rebuild from ['p', 'q']: the way to load a server list",
      run: () => {
        const array = letters();
        array.clear();
        ['p', 'q'].forEach((v) => array.push(new FormControl(v, { nonNullable: true })));
        return JSON.stringify(array.value);
      },
    },
    {
      code: 'Mounted phones form: add 3 phones (4 in all)',
      run: () =>
        measure(PhonesForm, this.env, async (box) => {
          for (let i = 0; i < 3; i++) box.instance.add();
          await box.settle();
          const form = box.instance.form;
          return `inputs ${box.host.querySelectorAll('input[inputmode=tel]').length} · phones errors ${JSON.stringify(form.controls.phones.errors)} · form valid ${form.valid}`;
        }),
    },
    {
      code: 'Mounted phones form: add a phone, type in it, remove phone 1',
      run: () =>
        measure(PhonesForm, this.env, async (box) => {
          box.instance.add();
          await box.settle();
          const second = box.host.querySelector<HTMLInputElement>('#ph-phone-1')!;
          second.value = '90000 22222';
          second.dispatchEvent(new Event('input'));
          box.instance.remove(0);
          await box.settle();
          const inputs = [...box.host.querySelectorAll<HTMLInputElement>('input[inputmode=tel]')];
          return `inputs ${inputs.length}, the same element kept: ${inputs[0] === second}, its id ${inputs[0].id}, value "${inputs[0].value}"`;
        }),
    },
  ];
}
