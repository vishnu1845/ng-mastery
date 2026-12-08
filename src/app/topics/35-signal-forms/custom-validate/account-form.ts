import { Component, signal } from '@angular/core';
import { apply, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { FieldErrors } from '@shared/forms/field-errors';
import { confirmMatches, dateRange, usernameRules } from './rules';

// CUSTOM RULES IN USE: a reusable schema, a sibling check and a tree check
@Component({
  selector: 'app-account-form',
  imports: [FormField, FormRoot, FieldErrors],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formRoot]="account" class="form">
      <div class="field">
        <label for="ca-username">Username</label>
        <input id="ca-username" [formField]="account.username" />
        <app-field-errors
          id="ca-username-errors"
          label="Username"
          [errors]="account.username().errors()"
        />
      </div>
      <div class="field">
        <label for="ca-password">Password</label>
        <input id="ca-password" type="password" [formField]="account.passwords.password" />
      </div>
      <div class="field">
        <label for="ca-confirm">Confirm password</label>
        <input id="ca-confirm" type="password" [formField]="account.passwords.confirm" />
        <app-field-errors
          id="ca-confirm-errors"
          label="Confirm"
          [errors]="account.passwords.confirm().errors()"
        />
      </div>
      <fieldset class="form-group">
        <legend>trip (validateTree on the group)</legend>
        <div class="field">
          <label for="ca-from">Departure</label>
          <input id="ca-from" type="date" [formField]="account.trip.from" />
        </div>
        <div class="field">
          <label for="ca-to">Return</label>
          <input id="ca-to" type="date" [formField]="account.trip.to" />
          <app-field-errors
            id="ca-to-errors"
            label="Return"
            [errors]="account.trip.to().errors()"
          />
        </div>
      </fieldset>
    </form>
  `,
})
export class AccountForm {
  readonly model = signal({
    username: '',
    passwords: { password: '', confirm: '' },
    trip: { from: '', to: '' },
  });

  readonly account = form(this.model, (path) => {
    required(path.username);
    apply(path.username, usernameRules);
    confirmMatches(path.passwords);
    dateRange(path.trip);
  });
}
