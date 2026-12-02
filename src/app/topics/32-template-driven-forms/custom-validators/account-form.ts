import { Component, inject, viewChild } from '@angular/core';
import { FormsModule, NgForm, NgModel, NgModelGroup } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';
import { StateTable } from '../_shared/state-table';
import { NoSpaces } from './no-spaces';
import { PasswordsMatch } from './passwords-match';
import { UsernameApi, UsernameFree } from './username-free';

// THREE CUSTOM VALIDATORS ON ONE FORM: sync, cross-field and async
@Component({
  selector: 'app-account-form',
  styleUrl: '../_shared/form-parts.scss',
  imports: [FormsModule, FieldErrors, StateTable, NoSpaces, PasswordsMatch, UsernameFree],
  templateUrl: './account-form.html',
})
export class AccountForm {
  protected readonly api = inject(UsernameApi);
  readonly ngForm = viewChild.required(NgForm);
  readonly username = viewChild.required<NgModel>('username');
  readonly passwords = viewChild.required(NgModelGroup);

  show(field: NgModel | NgModelGroup): boolean {
    return !!field.invalid && (!!field.touched || this.ngForm().submitted);
  }
}
