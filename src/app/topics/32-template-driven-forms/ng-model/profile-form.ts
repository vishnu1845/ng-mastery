import { JsonPipe } from '@angular/common';
import { Component, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

// NGFORM + NGMODEL: <form> gets NgForm automatically; each ngModel with a name registers in it
@Component({
  selector: 'app-profile-form',
  styleUrl: '../_shared/form-parts.scss',
  imports: [FormsModule, JsonPipe],
  template: `
    <form #f="ngForm" class="form">
      <!-- two-way: the signal and the form control stay in sync -->
      <div class="field">
        <label for="pf-name">Name</label>
        <input id="pf-name" name="name" [(ngModel)]="name" />
      </div>

      <!-- no binding: the value lives only in the form -->
      <div class="field">
        <label for="pf-city">City</label>
        <input id="pf-city" name="city" ngModel />
      </div>

      <!-- standalone: bound to the signal, but not part of the form -->
      <label class="toggle">
        <input type="checkbox" [(ngModel)]="news" [ngModelOptions]="{ standalone: true }" />
        Newsletter (standalone)
      </label>
    </form>
    <pre class="live mono">
name signal: {{ name() | json }}   news signal: {{ news() }}
f.value:     {{ f.value | json }}</pre>
  `,
})
export class ProfileForm {
  readonly name = signal('Naruto');
  readonly news = signal(false);
  readonly ngForm = viewChild.required(NgForm);
}
