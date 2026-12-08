import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

// BROKEN: a typo in formControlName
@Component({
  selector: 'app-typo-form',
  imports: [ReactiveFormsModule],
  template: `<form [formGroup]="form"><input formControlName="emial" /></form>`,
})
export class TypoForm {
  readonly form = new FormGroup({ email: new FormControl('') });
}

// BROKEN: formControlName with no [formGroup] around it
@Component({
  selector: 'app-no-parent-form',
  imports: [ReactiveFormsModule],
  template: `<input formControlName="email" />`,
})
export class NoParentForm {}
