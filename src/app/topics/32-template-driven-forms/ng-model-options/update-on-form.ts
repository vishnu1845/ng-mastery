import { JsonPipe } from '@angular/common';
import { Component, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

// UPDATEON: when the typed text reaches the model, and when validation runs
@Component({
  selector: 'app-update-on-form',
  styleUrl: '../_shared/form-parts.scss',
  imports: [FormsModule, JsonPipe],
  template: `
    <form #f="ngForm" class="form">
      <div class="field">
        <label for="uo-change">updateOn: 'change' (the default)</label>
        <input id="uo-change" name="change" [(ngModel)]="change" required minlength="3" />
      </div>
      <div class="field">
        <label for="uo-blur">updateOn: 'blur'</label>
        <input
          id="uo-blur"
          name="blur"
          [(ngModel)]="blur"
          [ngModelOptions]="{ updateOn: 'blur' }"
          required
          minlength="3"
        />
      </div>
      <div class="field">
        <label for="uo-submit">updateOn: 'submit'</label>
        <input
          id="uo-submit"
          name="submit"
          [(ngModel)]="submit"
          [ngModelOptions]="{ updateOn: 'submit' }"
          required
          minlength="3"
        />
      </div>
      <div class="form-actions">
        <button type="submit" class="btn">Submit</button>
      </div>
    </form>
    <pre class="live mono">
change() {{ change() | json }}  blur() {{ blur() | json }}  submit() {{ submit() | json }}
f.valid {{ f.valid }}</pre>
  `,
})
export class UpdateOnForm {
  readonly change = signal('');
  readonly blur = signal('');
  readonly submit = signal('');
  readonly ngForm = viewChild.required(NgForm);

  /** The three models and the three controls' validity. */
  report(): string {
    const valid = (name: string) => this.ngForm().form.get(name)?.valid;
    return `change "${this.change()}" ${valid('change') ? 'valid' : 'invalid'} · blur "${this.blur()}" ${valid('blur') ? 'valid' : 'invalid'} · submit "${this.submit()}" ${valid('submit') ? 'valid' : 'invalid'}`;
  }
}
