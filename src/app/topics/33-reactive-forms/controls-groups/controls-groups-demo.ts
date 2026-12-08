import { Component, EnvironmentInjector, inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { NoParentForm, TypoForm } from './mistakes';
import { ProfileForm } from './profile-form';

/** A reactive form live, then how it behaves, measured. */
@Component({
  imports: [CaseList, ProfileForm],
  selector: 'app-controls-groups-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './controls-groups-demo.html',
})
export default class ControlsGroupsDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'new ProfileForm().profile.value  // no template rendered at all',
      run: () => JSON.stringify(new ProfileForm().profile.value),
    },
    {
      code: "Mounted: profile.controls.name.setValue('Goku'), read the input before change detection",
      run: () =>
        measure(ProfileForm, this.env, (box) => {
          box.instance.profile.controls.name.setValue('Goku');
          const input = box.host.querySelector<HTMLInputElement>('#rp-name')!;
          return `input shows "${input.value}" right away`;
        }),
    },
    {
      code: "Mounted: type 'x@y.in' in Email, read the model",
      run: () =>
        measure(ProfileForm, this.env, async (box) => {
          const input = box.host.querySelector<HTMLInputElement>('#rp-email')!;
          input.value = 'x@y.in';
          input.dispatchEvent(new Event('input'));
          const profile = box.instance.profile;
          return `right away: email "${profile.value.email}", valid ${profile.valid}`;
        }),
    },
    {
      code: "profile.get('address.city')?.value  vs  profile.controls.address.controls.city.value",
      run: () => {
        const profile = new ProfileForm().profile;
        return `"${profile.get('address.city')?.value}" and "${profile.controls.address.controls.city.value}" · get('address.town') is ${profile.get('address.town')}`;
      },
    },
    {
      code: 'A FormGroup with no template: setValue, validity, touched',
      run: () => {
        const group = new FormGroup({ email: new FormControl('') });
        group.controls.email.setValue('naruto@example.dev');
        group.controls.email.markAsTouched();
        return `value ${JSON.stringify(group.value)} · dirty ${group.dirty} · touched ${group.touched}`;
      },
    },
    {
      code: '<input formControlName="emial" />  // the group has "email"',
      run: () => measure(TypoForm, this.env, () => 'no error'),
    },
    {
      code: '<input formControlName="email" />  // no [formGroup] around it',
      run: () => measure(NoParentForm, this.env, () => 'no error'),
    },
  ];
}
