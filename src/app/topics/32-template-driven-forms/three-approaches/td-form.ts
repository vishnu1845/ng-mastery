import { JsonPipe } from '@angular/common';
import { Component, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

// TEMPLATE-DRIVEN: the template creates the form; directives build the FormControls for you
@Component({
  selector: 'app-td-form',
  imports: [FormsModule, JsonPipe],
  template: `
    <form #f="ngForm" class="form">
      <div class="field">
        <label for="td-email">Email</label>
        <input id="td-email" name="email" type="email" ngModel required email />
      </div>
      <p class="mono muted value">value: {{ f.value | json }} · valid: {{ f.valid }}</p>
    </form>
  `,
})
export class TdForm {
  readonly ngForm = viewChild.required(NgForm);
}
