import { Component, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/** A text box that implements ControlValueAccessor and logs every call Angular makes. */
@Component({
  selector: 'app-logged-input',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: LoggedInput, multi: true }],
  template: `
    <input
      class="logged"
      [attr.aria-label]="label()"
      [value]="text()"
      [disabled]="disabled()"
      (input)="typed($any($event.target).value)"
      (blur)="onTouched()"
    />
  `,
})
export class LoggedInput implements ControlValueAccessor {
  readonly label = input('Name');
  /** When true, writeValue also calls onChange: a common mistake. */
  readonly echoWrites = input(false);
  readonly log = signal<string[]>([]);
  protected readonly text = signal('');
  protected readonly disabled = signal(false);
  private onChange: (value: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  // 1. FORMS → CONTROL: a new value to show
  writeValue(value: string | null): void {
    this.record(`writeValue(${JSON.stringify(value)})`);
    this.text.set(value ?? '');
    if (this.echoWrites()) this.onChange(value ?? ''); // ❌ don't
  }

  // 2. "call this when the user changes the value"
  registerOnChange(fn: (value: string) => void): void {
    this.record('registerOnChange(fn)');
    this.onChange = fn;
  }

  // 3. "call this when the user leaves the control"
  registerOnTouched(fn: () => void): void {
    this.record('registerOnTouched(fn)');
    this.onTouched = () => {
      this.record('onTouched()');
      fn();
    };
  }

  // 4. FORMS → CONTROL: disable() / enable()
  setDisabledState(disabled: boolean): void {
    this.record(`setDisabledState(${disabled})`);
    this.disabled.set(disabled);
  }

  // CONTROL → FORMS: the user typed
  protected typed(value: string): void {
    this.text.set(value);
    this.record(`onChange(${JSON.stringify(value)})`);
    this.onChange(value);
  }

  private record(call: string): void {
    this.log.update((log) => [...log, call]);
  }
}
