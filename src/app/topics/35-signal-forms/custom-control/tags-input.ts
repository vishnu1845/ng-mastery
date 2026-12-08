import { Component, input, model, output } from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';

// A CUSTOM CONTROL FOR SIGNAL FORMS: a value model, plus inputs the [formField] directive fills in
@Component({
  selector: 'app-tags-input',
  template: `
    <div class="tags" [class.invalid]="touched() && errors().length">
      @for (tag of value(); track tag) {
        <span class="tag">
          {{ tag }}
          <button
            type="button"
            class="remove"
            [attr.aria-label]="'Remove ' + tag"
            [disabled]="disabled()"
            (click)="remove(tag)"
          >
            ×
          </button>
        </span>
      }
      <input
        class="entry"
        [attr.aria-label]="label()"
        [attr.aria-required]="required()"
        [attr.aria-invalid]="touched() && errors().length > 0"
        [disabled]="disabled()"
        placeholder="Type, then Enter"
        (keydown.enter)="add($event)"
        (blur)="touch.emit()"
      />
    </div>
    @if (touched()) {
      @for (error of errors(); track $index) {
        <p class="field-error">{{ error.message ?? error.kind }}</p>
      }
    }
  `,
  styleUrl: './tags-input.scss',
})
export class TagsInput implements FormValueControl<string[]> {
  readonly label = input('Tags');

  // REQUIRED: the value, kept in sync with the field
  readonly value = model<string[]>([]);

  // OPTIONAL: filled in by [formField] when present
  readonly errors = input<readonly ValidationError[]>([]);
  readonly disabled = input(false);
  readonly required = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();

  protected add(event: Event): void {
    event.preventDefault();
    const entry = event.target as HTMLInputElement;
    const tag = entry.value.trim();
    if (tag && !this.value().includes(tag)) this.value.update((tags) => [...tags, tag]);
    entry.value = '';
  }

  protected remove(tag: string): void {
    this.value.update((tags) => tags.filter((t) => t !== tag));
  }
}
