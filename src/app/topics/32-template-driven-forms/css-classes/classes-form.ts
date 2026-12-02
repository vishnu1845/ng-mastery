import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClassList } from '../_shared/class-list';

// THE CLASSES ANGULAR ADDS: on every ngModel input, every ngModelGroup, and the form itself
@Component({
  selector: 'app-classes-form',
  imports: [FormsModule, ClassList],
  template: `
    <form #f="ngForm" #formEl class="form">
      <fieldset class="form-group" ngModelGroup="contact" #groupEl>
        <legend>ngModelGroup="contact"</legend>
        <div class="field">
          <label for="cl-email">Email (required, email)</label>
          <input id="cl-email" name="email" ngModel required email [disabled]="off()" #inputEl />
        </div>
      </fieldset>
      <div class="form-actions">
        <button type="submit" class="btn">Submit</button>
        <button type="button" class="btn" (click)="off.set(!off())">
          {{ off() ? 'Enable' : 'Disable' }} the input
        </button>
      </div>
    </form>
    <dl class="where">
      <dt>input</dt>
      <dd><app-class-list class="of-input" [of]="inputEl" /></dd>
      <dt>fieldset</dt>
      <dd><app-class-list class="of-group" [of]="groupEl" /></dd>
      <dt>form</dt>
      <dd><app-class-list class="of-form" [of]="formEl" /></dd>
    </dl>
  `,
  styles: `
    .where {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: var(--space-1) var(--space-3);
      margin: 0;
      font-size: var(--fs-xs);
    }
    dt {
      color: var(--text-muted);
    }
    dd {
      margin: 0;
    }
  `,
})
export class ClassesForm {
  readonly off = signal(false);
}
