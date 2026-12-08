import { FormControl, FormRecord, ValidatorFn, Validators } from '@angular/forms';

// THE JSON: what a server could send to describe a form
export interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'select' | 'checkbox';
  required?: boolean;
  min?: number;
  options?: string[];
  value?: string | number | boolean;
}

export const FEEDBACK_FORM: FieldConfig[] = [
  { name: 'name', label: 'Your name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'age', label: 'Age', type: 'number', min: 18 },
  {
    name: 'topic',
    label: 'Topic',
    type: 'select',
    options: ['Bug', 'Idea', 'Praise'],
    value: 'Idea',
  },
  { name: 'contactMe', label: 'You may contact me', type: 'checkbox', value: false },
];

export const EVENT_FORM: FieldConfig[] = [
  { name: 'title', label: 'Event title', type: 'text', required: true },
  { name: 'seats', label: 'Seats', type: 'number', min: 1, value: 10 },
];

// JSON → VALIDATORS
function validatorsFor(field: FieldConfig): ValidatorFn[] {
  const validators: ValidatorFn[] = [];
  if (field.required) validators.push(Validators.required);
  if (field.type === 'email') validators.push(Validators.email);
  if (field.min !== undefined) validators.push(Validators.min(field.min));
  return validators;
}

// JSON → FORM: a FormRecord, because the keys come from data, not from code
export function buildForm(fields: FieldConfig[]): FormRecord<FormControl<unknown>> {
  const form = new FormRecord<FormControl<unknown>>({});
  for (const field of fields) {
    const start = field.value ?? (field.type === 'checkbox' ? false : '');
    form.addControl(field.name, new FormControl<unknown>(start, validatorsFor(field)));
  }
  return form;
}
