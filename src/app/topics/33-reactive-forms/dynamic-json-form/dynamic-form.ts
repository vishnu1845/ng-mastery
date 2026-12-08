import { JsonPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';
import { buildForm, FieldConfig } from './field-config';

// ONE COMPONENT, ANY FORM: it renders whatever fields the JSON lists
@Component({
  selector: 'app-dynamic-form',
  imports: [ReactiveFormsModule, JsonPipe, FieldErrors],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  templateUrl: './dynamic-form.html',
})
export class DynamicForm {
  readonly fields = input<FieldConfig[]>([]);

  // A NEW FORM WHEN THE JSON CHANGES
  readonly form = computed(() => buildForm(this.fields()));

  control(name: string): FormControl<unknown> {
    return this.form().controls[name];
  }

  show(name: string): boolean {
    const control = this.control(name);
    return control.invalid && control.touched;
  }
}
