import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { render, ReproPair } from './repro';

// BROKEN: no [formGroup] around the input
@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule],
  template: '<input formControlName="email" />',
})
class Signup {
  readonly form = new FormGroup({ email: new FormControl('') });
}

// FIXED: the input inside [formGroup]
@Component({
  selector: 'app-signup-fixed',
  imports: [ReactiveFormsModule],
  template: '<form [formGroup]="form"><input formControlName="email" /></form>',
})
class SignupFixed {
  readonly form = new FormGroup({ email: new FormControl('') });
}

export default [
  { broken: (env) => render(Signup, env), fixed: (env) => render(SignupFixed, env) },
] satisfies ReproPair[];
