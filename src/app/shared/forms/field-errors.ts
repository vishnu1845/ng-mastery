import { Component, computed, input } from '@angular/core';
import { ValidationErrors } from '@angular/forms';

/** One readable sentence for one validation error. */
export function errorMessage(key: string, value: unknown, label: string): string {
  const detail = (value ?? {}) as Record<string, unknown>;
  switch (key) {
    case 'required':
      return `${label} is required.`;
    case 'minlength':
      return `Enter at least ${detail['requiredLength']} characters (now ${detail['actualLength']}).`;
    case 'maxlength':
      return `Use at most ${detail['requiredLength']} characters (now ${detail['actualLength']}).`;
    case 'minLength': // Signal Forms spell the kinds in camelCase
      return `Enter at least ${detail['minLength']} characters.`;
    case 'maxLength':
      return `Use at most ${detail['maxLength']} characters.`;
    case 'email':
      return 'Enter a valid email address.';
    case 'pattern':
      return `Use the format ${detail['requiredPattern'] ?? detail['pattern']}.`;
    case 'min':
      return `Enter ${detail['min']} or more.`;
    case 'max':
      return `Enter ${detail['max']} or less.`;
    default:
      // custom validators: a string value is the message
      return typeof value === 'string' ? value : `${label} is not valid (${key}).`;
  }
}

/** A Signal Forms error: a kind, an optional message and details. */
interface SignalError {
  kind: string;
  message?: string;
}

/**
 * The error messages under a field. Give it an id and point the input's aria-describedby at it.
 * It stays in the DOM (empty) and fills only when `show` is true, usually "touched or submitted".
 */
@Component({
  selector: 'app-field-errors',
  host: { 'aria-live': 'polite' },
  template: `
    @if (show()) {
      @for (message of messages(); track $index) {
        <p class="field-error">{{ message }}</p>
      }
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 2px;
    }
    :host:empty {
      display: none;
    }
    .field-error {
      margin: 0;
      color: var(--danger);
      font-size: var(--fs-xs);
    }
  `,
})
export class FieldErrors {
  /** Reactive and template-driven errors (an object), or Signal Forms errors (an array). */
  readonly errors = input<ValidationErrors | readonly SignalError[] | null | undefined>();
  readonly show = input(true);
  /** Used in messages: "Name is required." */
  readonly label = input('This field');

  protected readonly messages = computed(() => {
    const errors = this.errors() ?? {};
    // SIGNAL FORMS: a list of { kind, message } (not always a plain Array: anything with a length)
    if (typeof (errors as { length?: unknown }).length === 'number') {
      return Array.from(errors as ArrayLike<SignalError>).map(
        (error) => error.message ?? errorMessage(error.kind, error, this.label()),
      );
    }
    // REACTIVE AND TEMPLATE-DRIVEN: an object, one key per error
    return Object.entries(errors).map(([key, value]) => errorMessage(key, value, this.label()));
  });
}
