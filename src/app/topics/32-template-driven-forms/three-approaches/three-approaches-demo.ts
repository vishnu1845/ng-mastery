import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../_shared/mount';
import { ReactiveForm } from './reactive-form';
import { SignalForm } from './signal-form';
import { TdForm } from './td-form';

/** The same one-field form built three ways, then measured the same way. */
@Component({
  imports: [CaseList, TdForm, ReactiveForm, SignalForm],
  selector: 'app-three-approaches-demo',
  styleUrl: '../_shared/forms-lesson.scss',
  templateUrl: './three-approaches-demo.html',
})
export default class ThreeApproachesDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'Template-driven: mount it, read the value, wait one microtask, read again',
      run: () =>
        measure(TdForm, this.env, async (box) => {
          const form = box.instance.ngForm();
          const first = JSON.stringify(form.value);
          const classesFirst = box.classes('input');
          await box.settle();
          return `right away ${first}, classes ${classesFirst} · after a microtask ${JSON.stringify(form.value)}, classes ${box.classes('input')} · form novalidate: ${box.host.querySelector('form')?.hasAttribute('novalidate')}`;
        }),
    },
    {
      code: 'Reactive: the same',
      run: () =>
        measure(ReactiveForm, this.env, async (box) => {
          const form = box.instance.form;
          const first = JSON.stringify(form.value);
          const classesFirst = box.classes('input');
          await box.settle();
          return `right away ${first}, classes ${classesFirst} · after a microtask ${JSON.stringify(form.value)}, classes ${box.classes('input')} · form novalidate: ${box.host.querySelector('form')?.hasAttribute('novalidate')}`;
        }),
    },
    {
      code: 'Signal Forms: the same',
      run: () =>
        measure(SignalForm, this.env, async (box) => {
          const value = () => JSON.stringify(box.instance.signup().value());
          const first = value();
          const classesFirst = box.classes('input');
          await box.settle();
          return `right away ${first}, classes ${classesFirst} · after a microtask ${value()}, classes ${box.classes('input')} · form novalidate: ${box.host.querySelector('form')?.hasAttribute('novalidate')}`;
        }),
    },
    {
      code: "All three: type 'naruto@example' (no dot) and read valid",
      run: async () => {
        const td = await measure(TdForm, this.env, async (box) => {
          await box.settle();
          await box.type('input', 'naruto@example');
          return box.instance.ngForm().valid;
        });
        const reactive = await measure(ReactiveForm, this.env, async (box) => {
          await box.type('input', 'naruto@example');
          return box.instance.form.valid;
        });
        const signals = await measure(SignalForm, this.env, async (box) => {
          await box.type('input', 'naruto@example');
          return `${box.instance.signup().valid()} (model ${JSON.stringify(box.instance.model())})`;
        });
        return `template-driven ${td} · reactive ${reactive} · signal forms ${signals}`;
      },
    },
  ];
}
