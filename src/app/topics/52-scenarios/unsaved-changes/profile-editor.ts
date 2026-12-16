import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink, Routes } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ConfirmLeave, LeavesSafely, unsavedChangesGuard } from './unsaved-changes-guard';

@Component({
  selector: 'app-editor-home',
  imports: [RouterLink],
  template: `<p>Home. <a routerLink="/profile">Edit your profile</a></p>`,
})
export class EditorHome {}

/** A form page that warns before its changes are lost: by the router, or by closing the tab. */
@Component({
  selector: 'app-profile-editor',
  imports: [ReactiveFormsModule, RouterLink],
  host: { '(window:beforeunload)': 'beforeUnload($event)' },
  template: `
    <form class="form" [formGroup]="form" (ngSubmit)="save()">
      <div class="field">
        <label for="profile-name">Name</label>
        <input id="profile-name" formControlName="name" />
      </div>
      <div class="field">
        <label for="profile-city">City</label>
        <input id="profile-city" formControlName="city" />
      </div>
      <div class="form-actions">
        <button type="submit" class="btn-primary" [disabled]="form.pristine || saving()">
          {{ saving() ? 'Saving…' : 'Save' }}
        </button>
        <a routerLink="/">Back to home</a>
        <span class="muted state">{{ form.dirty ? 'Unsaved changes' : 'All saved' }}</span>
      </div>
    </form>
    @if (confirm.question(); as question) {
      <div class="callout confirm" role="alertdialog" aria-labelledby="leave-question">
        <p id="leave-question">{{ question }}</p>
        <div class="row">
          <button type="button" class="btn-ghost stay" (click)="confirm.reply(false)">Stay</button>
          <button type="button" class="btn-ghost leave" (click)="confirm.reply(true)">Leave</button>
        </div>
      </div>
    }
  `,
})
export class ProfileEditor implements LeavesSafely {
  private readonly http = inject(HttpClient);
  protected readonly confirm = inject(ConfirmLeave);
  readonly saving = signal(false);
  readonly form = inject(NonNullableFormBuilder).group({
    name: ['Naruto Uzumaki', Validators.required],
    city: ['Bengaluru'],
  });

  hasUnsavedChanges(): boolean {
    return this.form.dirty;
  }

  async save(): Promise<void> {
    this.saving.set(true);
    try {
      await firstValueFrom(this.http.patch('api/users/3', this.form.getRawValue()));
      this.form.markAsPristine(); // saved: leaving is safe again
    } finally {
      this.saving.set(false);
    }
  }

  /** Closing or reloading the tab: the browser shows its own "Leave site?" dialog. */
  protected beforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) event.preventDefault();
  }
}

export const EDITOR_ROUTES: Routes = [
  { path: '', component: EditorHome },
  { path: 'profile', component: ProfileEditor, canDeactivate: [unsavedChangesGuard] },
];
