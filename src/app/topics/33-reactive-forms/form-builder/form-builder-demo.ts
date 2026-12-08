import { Component, inject, Injector, runInInjectionContext } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { SignupBuilder } from './signup-builder';

/** FormBuilder live, then what reset() does with and without nonNullable. */
@Component({
  imports: [CaseList, SignupBuilder],
  selector: 'app-form-builder-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './form-builder-demo.html',
})
export default class FormBuilderDemo {
  private readonly fb = inject(FormBuilder);
  private readonly injector = inject(Injector);

  protected readonly cases: Case[] = [
    {
      code: "new FormControl('Naruto') → setValue('Goku') → reset()",
      run: () => {
        const name = new FormControl('Naruto');
        name.setValue('Goku');
        name.reset();
        return `value ${JSON.stringify(name.value)}`;
      },
    },
    {
      code: "new FormControl('Naruto', { nonNullable: true }) → setValue('Goku') → reset()",
      run: () => {
        const name = new FormControl('Naruto', { nonNullable: true });
        name.setValue('Goku');
        name.reset();
        return `value ${JSON.stringify(name.value)} · defaultValue ${JSON.stringify(name.defaultValue)}`;
      },
    },
    {
      code: "fb.group({ name: 'Naruto', plan: 'free' }) → change both → reset()",
      run: () => {
        const form = this.fb.group({ name: 'Naruto', plan: 'free' });
        form.setValue({ name: 'Goku', plan: 'pro' });
        form.reset();
        return `value ${JSON.stringify(form.value)}`;
      },
    },
    {
      code: "fb.nonNullable.group({ name: 'Naruto', plan: 'free' }) → change both → reset()",
      run: () => {
        const form = this.fb.nonNullable.group({ name: 'Naruto', plan: 'free' });
        form.setValue({ name: 'Goku', plan: 'pro' });
        form.reset();
        return `value ${JSON.stringify(form.value)}`;
      },
    },
    {
      code: "inject(NonNullableFormBuilder).group({ name: 'Naruto' }) → reset()",
      run: () =>
        runInInjectionContext(this.injector, () => {
          const form = inject(NonNullableFormBuilder).group({ name: 'Naruto' });
          form.setValue({ name: 'Goku' });
          form.reset();
          return `value ${JSON.stringify(form.value)}`;
        }),
    },
    {
      code: "fb.group({ name: ['', Validators.required] })  // the array form: [value, validators]",
      run: () => {
        const form = this.fb.group({ name: ['', Validators.required] });
        return `name is a FormControl: ${form.controls.name instanceof FormControl}, errors ${JSON.stringify(form.controls.name.errors)}`;
      },
    },
    {
      code: 'fb.group(…) and new FormGroup(…): the same thing?',
      run: () => {
        const built = this.fb.group({ name: 'Naruto' });
        const manual = new FormGroup({ name: new FormControl('Naruto') });
        return `both FormGroup: ${built instanceof FormGroup && manual instanceof FormGroup} · values ${JSON.stringify(built.value)} and ${JSON.stringify(manual.value)}`;
      },
    },
    {
      code: "fb.nonNullable.group({ name: 'Naruto' }) → reset({ name: 'Mikasa' }) → reset()",
      run: () => {
        const form = this.fb.nonNullable.group({ name: 'Naruto' });
        form.reset({ name: 'Mikasa' });
        const after = JSON.stringify(form.value);
        form.reset();
        return `after reset({ name: 'Mikasa' }) ${after} · after reset() ${JSON.stringify(form.value)}`;
      },
    },
  ];
}
