import {
  Component,
  EnvironmentInjector,
  inject,
  Injector,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { FormControl } from '@angular/forms';
import { form } from '@angular/forms/signals';
import { extractValue } from '@angular/forms/signals/compat';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { ReactiveInSignal, SignalInReactive, WithStatusClasses } from './interop-forms';

/** Migrating between reactive forms and Signal Forms, measured. */
@Component({
  imports: [CaseList, SignalInReactive, ReactiveInSignal, WithStatusClasses],
  selector: 'app-reactive-interop-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './reactive-interop-demo.html',
})
export default class ReactiveInteropDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);

  protected readonly cases: Case[] = [
    {
      code: 'SignalFormControl in a FormGroup: profile.value, then clear the name',
      run: () =>
        measure(SignalInReactive, this.env, (box) => {
          const profile = box.instance.profile;
          const before = `${JSON.stringify(profile.value)} ${profile.status}`;
          box.instance.name.setValue('');
          return `${before} → name '' → ${profile.status}, name errors ${JSON.stringify(profile.controls.name.errors)}`;
        }),
    },
    {
      code: "Type 'Itachi' in the SignalFormControl's input",
      run: () =>
        measure(
          SignalInReactive,
          this.env,
          async (box) => {
            let emitted = 0;
            box.instance.profile.valueChanges.subscribe(() => emitted++);
            const input = box.host.querySelector<HTMLInputElement>('#ir-name')!;
            input.value = 'Itachi';
            input.dispatchEvent(new Event('input'));
            const now = box.instance.profile.value.name;
            await box.settle();
            return `right away "${now}" · after change detection "${box.instance.profile.value.name}" · group valueChanges ${emitted}×`;
          },
          { attach: true },
        ),
    },
    {
      code: 'compatForm with a FormControl in the model: value and validity',
      run: () =>
        measure(ReactiveInSignal, this.env, (box) => {
          const contact = box.instance.contact;
          const raw = contact().value().phone;
          const extracted = extractValue(contact).phone;
          return `contact().value().phone is a FormControl: ${raw instanceof FormControl} · contact.phone().value() "${contact.phone().value()}" · extractValue(contact).phone is a FormControl: ${(extracted as unknown) instanceof FormControl} · valid ${contact().valid()}`;
        }),
    },
    {
      code: "phone.setValue('98220 11111') on the old FormControl",
      run: () =>
        measure(ReactiveInSignal, this.env, (box) => {
          box.instance.phone.setValue('98220 11111');
          const contact = box.instance.contact;
          return `contact.phone().value() "${contact.phone().value()}" · contact valid ${contact().valid()}`;
        }),
    },
    {
      code: 'provideSignalFormsConfig({ classes: NG_STATUS_CLASSES }): the input',
      run: () =>
        measure(
          WithStatusClasses,
          this.env,
          async (box) => {
            await new Promise((done) => setTimeout(done, 50)); // classes are written after render
            return `classes "${[...box.host.querySelector('input')!.classList].join(' ')}"`;
          },
          { attach: true },
        ),
    },
    {
      code: 'extractValue(form, { dirty: true }) after changing one field',
      run: () =>
        runInInjectionContext(this.injector, () => {
          const user = form(
            signal({ name: 'Naruto', email: 'naruto@example.dev', city: 'Konoha' }),
          );
          user.city().value.set('Suna');
          user.city().markAsDirty();
          return `${JSON.stringify(extractValue(user, { dirty: true }))}: only what changed, ready for a PATCH`;
        }),
    },
  ];
}
