import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';

export interface Profile {
  name: string;
  email: string;
  address: { city: string; pin: string };
}

// SIGNAL FORMS: your signal is the model; form() wraps it in a tree of fields
@Component({
  selector: 'app-profile-form',
  imports: [FormField, FormRoot, JsonPipe],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formRoot]="profile" class="form">
      <div class="field">
        <label for="sp-name">Name</label>
        <input id="sp-name" [formField]="profile.name" />
      </div>
      <div class="field">
        <label for="sp-email">Email</label>
        <input id="sp-email" type="email" [formField]="profile.email" />
      </div>
      <fieldset class="form-group">
        <legend>profile.address</legend>
        <div class="field">
          <label for="sp-city">City</label>
          <input id="sp-city" [formField]="profile.address.city" />
        </div>
        <div class="field">
          <label for="sp-pin">PIN</label>
          <input id="sp-pin" [formField]="profile.address.pin" />
        </div>
      </fieldset>
      <div class="form-actions">
        <button type="button" class="btn" (click)="moveToSuna()">
          model.update(…city: 'Suna')
        </button>
      </div>
    </form>
    <pre class="live mono">
model():           {{ model() | json }}
profile().valid(): {{ profile().valid() }}</pre>
  `,
})
export class ProfileForm {
  // THE MODEL: a plain writable signal
  readonly model = signal<Profile>({
    name: 'Naruto',
    email: 'naruto@example.dev',
    address: { city: 'Konoha', pin: '110001' },
  });

  // THE FORM: a field for every property, plus the rules
  readonly profile = form(this.model, (path) => {
    required(path.name);
    email(path.email);
  });

  moveToSuna(): void {
    this.model.update((profile) => ({ ...profile, address: { ...profile.address, city: 'Suna' } }));
  }
}
