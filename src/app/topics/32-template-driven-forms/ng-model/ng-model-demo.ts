import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../_shared/mount';
import { NoForm, NoName, SameName } from './mistakes';
import { ProfileForm } from './profile-form';

/** ngForm and ngModel live, then their surprises measured. */
@Component({
  imports: [CaseList, ProfileForm],
  selector: 'app-ng-model-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './ng-model-demo.html',
})
export default class NgModelDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'The profile form: f.value right after the first render, then after one microtask',
      run: () =>
        measure(ProfileForm, this.env, async (box) => {
          const form = box.instance.ngForm();
          const first = JSON.stringify(form.value);
          await box.settle();
          return `right away ${first} · after a microtask ${JSON.stringify(form.value)}`;
        }),
    },
    {
      code: "Type 'Goku' in Name: what the signal holds",
      run: () =>
        measure(ProfileForm, this.env, async (box) => {
          await box.settle();
          await box.type('#pf-name', 'Goku');
          return `name() is "${box.instance.name()}" · f.value ${JSON.stringify(box.instance.ngForm().value)}`;
        }),
    },
    {
      code: "name.set('Mikasa') from code: what the input shows",
      run: () =>
        measure(ProfileForm, this.env, async (box) => {
          await box.settle();
          box.instance.name.set('Mikasa');
          box.ref.changeDetectorRef.detectChanges();
          const right = box.host.querySelector<HTMLInputElement>('#pf-name')!.value;
          await box.settle();
          const later = box.host.querySelector<HTMLInputElement>('#pf-name')!.value;
          return `right after detectChanges "${right}" · after a microtask "${later}"`;
        }),
    },
    {
      code: '<form><input ngModel /></form>  // no name',
      run: () =>
        measure(NoName, this.env, async (box) => {
          await box.settle();
          return `no error · f.value ${JSON.stringify(box.instance.ngForm().value)}`;
        }),
    },
    {
      code: '<input name="city" ngModel /> twice: type in the first one',
      run: () =>
        measure(SameName, this.env, async (box) => {
          await box.settle();
          await box.type('#a', 'Pune');
          const second = box.host.querySelector<HTMLInputElement>('#b')!.value;
          const [a, b] = box.instance.models();
          return `one shared FormControl: ${a.control === b.control} · the second input still shows "${second}" · f.value ${JSON.stringify(box.instance.ngForm().value)}`;
        }),
    },
    {
      code: '<input [(ngModel)]="city" />  // outside any form, no name',
      run: () =>
        measure(NoForm, this.env, async (box) => {
          await box.settle();
          await box.type('input', 'Goa');
          return `works · city is "${box.instance.city}"`;
        }),
    },
  ];
}
