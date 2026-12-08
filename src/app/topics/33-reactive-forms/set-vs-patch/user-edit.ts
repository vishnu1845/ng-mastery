import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

// AN EDIT FORM: fill it from "the server" with setValue or patchValue
@Component({
  selector: 'app-user-edit',
  imports: [ReactiveFormsModule, JsonPipe],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="form" class="form">
      <div class="field">
        <label for="ue-name">Name</label>
        <input id="ue-name" formControlName="name" />
      </div>
      <div class="field">
        <label for="ue-email">Email</label>
        <input id="ue-email" formControlName="email" />
      </div>
      <div class="field">
        <label for="ue-role">Role</label>
        <select id="ue-role" formControlName="role">
          <option value="viewer">viewer</option>
          <option value="editor">editor</option>
          <option value="admin">admin</option>
        </select>
      </div>
    </form>
    <div class="form-actions">
      <button type="button" class="btn" (click)="loadAll()">setValue(server user)</button>
      <button type="button" class="btn" (click)="loadName()">setValue(&#123; name &#125;)</button>
      <button type="button" class="btn" (click)="patchName()">
        patchValue(&#123; name &#125;)
      </button>
      <button type="button" class="btn" (click)="toggleEmail()">
        {{ form.controls.email.disabled ? 'Enable' : 'Disable' }} email
      </button>
    </div>
    @if (error()) {
      <p class="text-danger note" role="alert">{{ error() }}</p>
    }
    <pre class="live mono">
form.value:         {{ form.value | json }}
form.getRawValue(): {{ form.getRawValue() | json }}</pre>
  `,
})
export class UserEdit {
  readonly form = new FormGroup({
    name: new FormControl('Naruto', { nonNullable: true }),
    email: new FormControl('naruto@example.dev', { nonNullable: true }),
    role: new FormControl('viewer', { nonNullable: true }),
  });
  protected readonly error = signal('');

  // A SERVER OBJECT: has an id the form doesn't know
  private readonly serverUser = { id: 7, name: 'Goku', email: 'goku@example.dev', role: 'admin' };

  protected loadAll(): void {
    this.try(() => this.form.setValue(this.serverUser as never));
  }

  protected loadName(): void {
    this.try(() => this.form.setValue({ name: 'Mikasa' } as never));
  }

  protected patchName(): void {
    this.try(() => this.form.patchValue({ name: 'Mikasa' }));
  }

  protected toggleEmail(): void {
    const email = this.form.controls.email;
    if (email.disabled) email.enable();
    else email.disable();
  }

  private try(change: () => void): void {
    try {
      change();
      this.error.set('');
    } catch (error) {
      this.error.set(`Threw: ${(error as Error).message}`);
    }
  }
}
