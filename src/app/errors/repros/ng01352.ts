import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { render, ReproPair } from './repro';

// BROKEN: ngModel inside a form, no name
@Component({
  selector: 'app-profile',
  imports: [FormsModule],
  template: '<form><input [(ngModel)]="city" /></form>',
})
class Profile {
  readonly city = signal('Pune');
}

// FIXED: a name
@Component({
  selector: 'app-profile-fixed',
  imports: [FormsModule],
  template: '<form><input name="city" [(ngModel)]="city" /></form>',
})
class ProfileFixed {
  readonly city = signal('Pune');
}

export default [
  { broken: (env) => render(Profile, env), fixed: (env) => render(ProfileFixed, env) },
] satisfies ReproPair[];
