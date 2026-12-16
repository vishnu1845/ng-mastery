import { FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';

/** One field of a form described as data, for example JSON from the server. */
export interface FieldConfig {
  key: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'select' | 'checkbox';
  required?: boolean;
  minLength?: number;
  min?: number;
  max?: number;
  options?: string[];
  /** Show (and validate) this field only while another field has this value. */
  showWhen?: { key: string; equals: unknown };
}

export const SIGNUP_FORM: FieldConfig[] = [
  { key: 'name', label: 'Name', type: 'text', required: true, minLength: 3 },
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'age', label: 'Age', type: 'number', min: 18, max: 99 },
  { key: 'plan', label: 'Plan', type: 'select', options: ['free', 'pro', 'team'], required: true },
  {
    key: 'teamSize',
    label: 'Team size',
    type: 'number',
    required: true,
    min: 2,
    showWhen: { key: 'plan', equals: 'team' },
  },
  { key: 'terms', label: 'I accept the terms', type: 'checkbox', required: true },
];

function validatorsFor(field: FieldConfig): ValidatorFn[] {
  const validators: ValidatorFn[] = [];
  if (field.required) {
    validators.push(field.type === 'checkbox' ? Validators.requiredTrue : Validators.required);
  }
  if (field.minLength !== undefined) validators.push(Validators.minLength(field.minLength));
  if (field.type === 'email') validators.push(Validators.email);
  if (field.min !== undefined) validators.push(Validators.min(field.min));
  if (field.max !== undefined) validators.push(Validators.max(field.max));
  return validators;
}

/** A FormGroup with one control per field, its validators taken from the config. */
export function buildForm(fields: FieldConfig[]): FormGroup<Record<string, FormControl>> {
  const form = new FormGroup<Record<string, FormControl>>({});
  for (const field of fields) {
    const start = field.type === 'checkbox' ? false : null;
    form.addControl(field.key, new FormControl(start, validatorsFor(field)));
  }
  applyVisibility(form, fields);
  return form;
}

/** Hidden fields are disabled: they skip validation and leave form.value. */
export function applyVisibility(form: FormGroup, fields: FieldConfig[]): void {
  for (const field of fields) {
    if (!field.showWhen) continue;
    const control = form.get(field.key)!;
    const show = form.get(field.showWhen.key)?.value === field.showWhen.equals;
    if (show && control.disabled) control.enable({ emitEvent: false });
    if (!show && control.enabled) control.disable({ emitEvent: false });
  }
}
