import { Component, ElementRef, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

// A CUSTOM FORM CONTROL WITH CONTROLVALUEACCESSOR: five stars, value 0 (none) to 5
@Component({
  selector: 'app-star-rating',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: StarRating, multi: true }],
  host: {
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
    '[attr.aria-disabled]': 'disabled()',
    '(focusout)': 'leave($event)',
  },
  template: `
    @for (star of stars; track star) {
      <button
        type="button"
        role="radio"
        class="star"
        [class.on]="star <= value()"
        [attr.aria-checked]="star === value()"
        [attr.aria-label]="star + (star === 1 ? ' star' : ' stars')"
        [tabIndex]="star === (value() || 1) ? 0 : -1"
        [disabled]="disabled()"
        (click)="choose(star)"
        (keydown)="move($event)"
      >
        ★
      </button>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      gap: 2px;
    }
    .star {
      padding: 0 2px;
      border: 0;
      background: none;
      color: var(--border-strong);
      font-size: 1.75rem;
      line-height: 1;
      cursor: pointer;
    }
    .star.on {
      color: var(--warning);
    }
    .star:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }
  `,
})
export class StarRating implements ControlValueAccessor {
  readonly label = input('Rating');
  protected readonly stars = [1, 2, 3, 4, 5];
  protected readonly value = signal(0);
  protected readonly disabled = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  // THE CALLBACKS ANGULAR GIVES US (no-ops until it does)
  private onChange: (value: number) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  // FORMS → CONTROL: show this value (null after a reset)
  writeValue(value: number | null): void {
    this.value.set(value ?? 0);
  }

  // SAVE THE CALLBACKS
  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  // FORMS → CONTROL: disable()/enable() on the FormControl
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  // CONTROL → FORMS: the user picked a star
  protected choose(star: number): void {
    this.value.set(star);
    this.onChange(star);
  }

  // KEYBOARD: arrows move like a radio group
  protected move(event: KeyboardEvent): void {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(5, Math.max(1, this.value() + step));
    this.choose(next);
    this.host.nativeElement.querySelectorAll<HTMLElement>('.star')[next - 1]?.focus();
  }

  // TOUCHED: when focus leaves the whole group, not when it moves between stars
  protected leave(event: FocusEvent): void {
    if (!this.host.nativeElement.contains(event.relatedTarget as Node | null)) this.onTouched();
  }
}
