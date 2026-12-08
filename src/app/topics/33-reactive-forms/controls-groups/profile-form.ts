import { JsonPipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

// THE MODEL IN THE CLASS: a FormGroup of FormControls (and a nested group); the template only connects
@Component({
  selector: 'app-profile-form',
  imports: [ReactiveFormsModule, JsonPipe],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="profile" class="form">
      <div class="field">
        <label for="rp-name">Name</label>
        <input id="rp-name" formControlName="name" />
      </div>
      <div class="field">
        <label for="rp-email">Email</label>
        <input id="rp-email" type="email" formControlName="email" />
      </div>
      <fieldset class="form-group" formGroupName="address">
        <legend>formGroupName="address"</legend>
        <div class="field">
          <label for="rp-city">City</label>
          <input id="rp-city" formControlName="city" />
        </div>
      </fieldset>
    </form>

    <!-- a control on its own, no form around it -->
    <div class="field">
      <label for="rp-search">Search ([formControl], outside the form)</label>
      <input id="rp-search" [formControl]="search" />
    </div>
    <pre class="live mono">
profile.value: {{ profile.value | json }}
profile.valid: {{ profile.valid }}   search.value: {{ search.value | json }}</pre>
  `,
})
export class ProfileForm {
  readonly profile = new FormGroup({
    name: new FormControl('Naruto', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    address: new FormGroup({
      city: new FormControl('Pune'),
    }),
  });

  readonly search = new FormControl('');
}
