import { JsonPipe } from '@angular/common';
import { Component, computed, effect, input, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';
import { applyVisibility, buildForm, FieldConfig } from './form-config';

/** Renders any list of FieldConfig as a working reactive form. */
@Component({
  selector: 'app-dynamic-form',
  imports: [FieldErrors, JsonPipe, ReactiveFormsModule],
  template: `
    <form class="form" [formGroup]="form()" (ngSubmit)="submit()">
      @for (field of fields(); track field.key) {
        @let control = form().controls[field.key];
        @if (control.enabled) {
          <div class="field">
            @switch (field.type) {
              @case ('checkbox') {
                <label class="check">
                  <input type="checkbox" [id]="'dyn-' + field.key" [formControlName]="field.key" />
                  {{ field.label }}
                </label>
              }
              @case ('select') {
                <label [for]="'dyn-' + field.key">{{ field.label }}</label>
                <select [id]="'dyn-' + field.key" [formControlName]="field.key">
                  <option [ngValue]="null" disabled>Choose…</option>
                  @for (option of field.options; track option) {
                    <option [ngValue]="option">{{ option }}</option>
                  }
                </select>
              }
              @case ('number') {
                <label [for]="'dyn-' + field.key">{{ field.label }}</label>
                <!-- a static type="number": only then the number accessor gives numbers -->
                <input type="number" [id]="'dyn-' + field.key" [formControlName]="field.key" />
              }
              @default {
                <label [for]="'dyn-' + field.key">{{ field.label }}</label>
                <input
                  [type]="field.type"
                  [id]="'dyn-' + field.key"
                  [formControlName]="field.key"
                />
              }
            }
            <app-field-errors
              [errors]="control.errors"
              [show]="control.touched || submitted()"
              [label]="field.label"
            />
          </div>
        }
      }
      <div class="form-actions">
        <button type="submit" class="btn-primary">Submit</button>
      </div>
    </form>
    @if (sent()) {
      <pre class="json sent">{{ sent() | json }}</pre>
    }
  `,
  styles: `
    .check {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
    .sent {
      white-space: pre-wrap;
    }
  `,
})
export class DynamicForm {
  readonly fields = input.required<FieldConfig[]>();
  /** A new config builds a new form. */
  readonly form = computed(() => buildForm(this.fields()));
  readonly submitted = signal(false);
  readonly sent = signal<Record<string, unknown> | null>(null);

  constructor() {
    // Show or hide dependent fields as the values change
    effect((onCleanup) => {
      const form = this.form();
      const fields = this.fields();
      const subscription = form.valueChanges.subscribe(() => applyVisibility(form, fields));
      onCleanup(() => subscription.unsubscribe());
    });
  }

  submit(): void {
    this.submitted.set(true);
    const form = this.form();
    form.markAllAsTouched();
    this.sent.set(form.valid ? form.value : null);
  }
}
