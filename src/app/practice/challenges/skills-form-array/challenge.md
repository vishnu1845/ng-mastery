## Task

A user can have any number of skills. "Add skill" adds an empty row, "Remove" takes one away, and there is always **at least one** row. Name the inputs "Skill 1", "Skill 2"… (`aria-label`). "Save" shows the skills joined with commas, but only when every row is filled in.

## Starter

```ts
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form>
      <!-- one row per skill: an input and a "Remove" button -->
      <button type="button">Add skill</button>
      <button type="button">Save</button>
    </form>
    <p>{{ saved() }}</p>
  `,
})
export class App {
  private readonly builder = inject(FormBuilder).nonNullable;
  readonly saved = signal('');

  readonly form = this.builder.group({
    skills: this.builder.array([this.newSkill()]),
  });

  private newSkill() {
    return this.builder.control('', Validators.required);
  }
}
```

## Solution

```ts
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="save()">
      <div formArrayName="skills">
        @for (skill of skills.controls; track skill; let i = $index) {
          <p>
            <input [formControlName]="i" [attr.aria-label]="'Skill ' + (i + 1)" />
            <button type="button" [disabled]="skills.length === 1" (click)="skills.removeAt(i)">
              Remove
            </button>
          </p>
        }
      </div>
      <button type="button" (click)="add()">Add skill</button>
      <button>Save</button>
    </form>
    <p>{{ saved() }}</p>
  `,
})
export class App {
  private readonly builder = inject(FormBuilder).nonNullable;
  readonly saved = signal('');

  readonly form = this.builder.group({
    skills: this.builder.array([this.newSkill()]),
  });
  readonly skills = this.form.controls.skills;

  add(): void {
    this.skills.push(this.newSkill());
  }

  save(): void {
    if (this.form.valid) this.saved.set(this.skills.getRawValue().join(', '));
  }

  private newSkill() {
    return this.builder.control('', Validators.required);
  }
}
```

## Hints

1. Connect three levels: `[formGroup]="form"`, inside it `formArrayName="skills"`, and on each input `[formControlName]="i"`.
2. Loop over `form.controls.skills.controls` with `track skill` and `let i = $index`.
3. `push()` adds a control and `removeAt(i)` removes one. Buttons that must not submit need `type="button"`.

## Why it works

Track the control itself, not `$index`. When you remove row 1, Angular then removes that row's element. With `track $index` it would remove the last element and move the texts around, and the cursor jumps to another field.
