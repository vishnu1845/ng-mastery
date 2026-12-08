import { JsonPipe } from '@angular/common';
import { Component, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { StateTable } from '../_shared/state-table';

// RESET() VS RESETFORM(): both clear the values; only resetForm() forgets the submit
@Component({
  selector: 'app-reset-form',
  styleUrl: '../_shared/form-parts.scss',
  imports: [FormsModule, JsonPipe, StateTable],
  template: `
    <form #f="ngForm" class="form">
      <div class="field">
        <label for="rs-name">Name (required)</label>
        <input id="rs-name" name="name" [(ngModel)]="name" required />
      </div>
      <div class="field">
        <label for="rs-city">City</label>
        <input id="rs-city" name="city" ngModel />
      </div>
      <div class="form-actions">
        <button type="submit" class="btn">Submit</button>
        <button type="button" class="btn" (click)="f.reset()">f.reset()</button>
        <button type="button" class="btn" (click)="f.resetForm()">f.resetForm()</button>
        <button type="button" class="btn" (click)="f.resetForm({ name: 'Naruto', city: 'Pune' })">
          f.resetForm(&#123; name: 'Naruto', city: 'Pune' &#125;)
        </button>
        <button type="reset" class="btn">&lt;button type="reset"&gt;</button>
      </div>
    </form>
    <pre class="live mono">name signal: {{ name() | json }}</pre>
    <app-state-table [control]="f.form" [form]="f" />
  `,
})
export class ResetForm {
  readonly name = signal<string | null>('');
  readonly ngForm = viewChild.required(NgForm);
}
