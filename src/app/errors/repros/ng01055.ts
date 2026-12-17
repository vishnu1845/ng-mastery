import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { render, ReproPair } from './repro';

// BROKEN: a typo in formControlName, the group has "email"
@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  template: '<form [formGroup]="form"><input formControlName="emial" /></form>',
})
class Profile {
  readonly form = new FormGroup({ name: new FormControl('Naruto'), email: new FormControl('') });
}

// FIXED: the exact name from the group
@Component({
  selector: 'app-profile-fixed',
  imports: [ReactiveFormsModule],
  template: '<form [formGroup]="form"><input formControlName="email" /></form>',
})
class ProfileFixed {
  readonly form = new FormGroup({ name: new FormControl('Naruto'), email: new FormControl('') });
}

export default [
  { broken: (env) => render(Profile, env), fixed: (env) => render(ProfileFixed, env) },
] satisfies ReproPair[];
