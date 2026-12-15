import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Ninja } from './ninjas';

/** The dialog's form. Closing with a value hands that value to afterClosed(). */
@Component({
  selector: 'app-add-ninja-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
  ],
  template: `
    <h2 mat-dialog-title>Add a ninja to {{ village }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" id="add-ninja" class="fields">
        <mat-form-field>
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" />
          @if (form.controls.name.hasError('required')) {
            <mat-error>A name is required</mat-error>
          } @else if (form.controls.name.hasError('minlength')) {
            <mat-error>At least 3 letters</mat-error>
          }
        </mat-form-field>
        <mat-form-field>
          <mat-label>Missions</mat-label>
          <input matInput type="number" formControlName="missions" />
          <mat-hint>Finished missions</mat-hint>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton type="button" mat-dialog-close>Cancel</button>
      <button
        matButton="filled"
        type="submit"
        form="add-ninja"
        [disabled]="form.invalid"
        [mat-dialog-close]="ninja()"
      >
        Add
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .fields {
      display: grid;
      gap: var(--space-2);
      padding-top: var(--space-2);
    }
  `,
})
export class AddNinjaDialog {
  /** What the opener passed in `data`. */
  protected readonly village = inject<{ village: string }>(MAT_DIALOG_DATA).village;

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    missions: new FormControl(0, { nonNullable: true }),
  });

  protected ninja(): Ninja {
    const { name, missions } = this.form.getRawValue();
    return { name: name.trim(), village: this.village, missions };
  }
}
