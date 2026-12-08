import {
  Component,
  EnvironmentInjector,
  inject,
  Injector,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { Profile, ProfileForm } from './profile-form';

/** form(), [formField] and the model signal, live and measured. */
@Component({
  imports: [CaseList, ProfileForm],
  selector: 'app-basic-form-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './basic-form-demo.html',
})
export default class BasicFormDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);

  /** A form with no template, made in an injection context. */
  private bare() {
    return runInInjectionContext(this.injector, () => {
      const model = signal<Profile>({
        name: 'Naruto',
        email: 'naruto@example.dev',
        address: { city: 'Konoha', pin: '110001' },
      });
      return { model, profile: form(model) };
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'form(model), no template: profile.name().value() and profile().value() === model()',
      run: () => {
        const { model, profile } = this.bare();
        return `"${profile.name().value()}" · same object as the model: ${profile().value() === model()}`;
      },
    },
    {
      code: "profile.address.city().value.set('Suna'): the model after",
      run: () => {
        const { model, profile } = this.bare();
        const before = model();
        profile.address.city().value.set('Suna');
        const after = model();
        return `city "${after.address.city}" · new root object ${before !== after} · new address object ${before.address !== after.address} · old object still "${before.address.city}"`;
      },
    },
    {
      code: "Mounted: type 'Sasuke' in Name, read the model at once",
      run: () =>
        measure(ProfileForm, this.env, (box) => {
          const input = box.host.querySelector<HTMLInputElement>('#sp-name')!;
          input.value = 'Sasuke';
          input.dispatchEvent(new Event('input'));
          return `model().name "${box.instance.model().name}"`;
        }),
    },
    {
      code: "Mounted: model.update(…city: 'Suna'), read the input before and after change detection",
      run: () =>
        measure(ProfileForm, this.env, (box) => {
          box.instance.moveToSuna();
          const input = box.host.querySelector<HTMLInputElement>('#sp-city')!;
          const before = input.value;
          box.ref.changeDetectorRef.detectChanges();
          return `before "${before}" · after "${input.value}"`;
        }),
    },
    {
      code: 'Mounted: the <form> and the name input, as rendered',
      run: () =>
        measure(ProfileForm, this.env, (box) => {
          const formElement = box.host.querySelector('form')!;
          const input = box.host.querySelector<HTMLInputElement>('#sp-name')!;
          const classes =
            [...input.classList].filter((name) => name.startsWith('ng-')).join(' ') || '(none)';
          return `form novalidate ${formElement.hasAttribute('novalidate')} · input name "${input.name.replace(/\d+/, 'N')}", required ${input.required}, ng-* classes ${classes}`;
        }),
    },
    {
      code: 'Mounted: submit the <form> (Enter or a submit button)',
      run: () =>
        measure(ProfileForm, this.env, (box) => {
          const event = new Event('submit', { cancelable: true });
          box.host.querySelector('form')!.dispatchEvent(event);
          return `default prevented (no page reload): ${event.defaultPrevented}`;
        }),
    },
  ];
}
