import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '@core/mock-api/mock-data';
import { FieldErrors } from '@shared/forms/field-errors';
import { finalize, Observable } from 'rxjs';

type UserFields = Omit<User, 'id'>;

// CRUD WITH ONE REACTIVE FORM: the same form creates and edits
@Component({
  selector: 'app-users-crud',
  imports: [ReactiveFormsModule, FieldErrors],
  styleUrl: './users-crud.scss',
  templateUrl: './users-crud.html',
})
export class UsersCrud {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly formElement = viewChild.required<ElementRef<HTMLFormElement>>('formElement');

  readonly users = signal<User[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly requests = signal<string[]>([]);
  readonly failNextSave = signal(false);

  // THE FORM: nonNullable, so reset() goes back to these start values
  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    role: this.fb.control<User['role']>('viewer'),
    city: ['', Validators.required],
  });

  constructor() {
    this.load();
  }

  // READ
  load(): void {
    this.send('GET api/users', this.http.get<User[]>('api/users'), (users) =>
      this.users.set(users),
    );
  }

  // EDIT: reset(value) fills the form AND clears touched/dirty from the last edit
  edit(user: User): void {
    const { id, ...fields } = user;
    this.editingId.set(id);
    this.form.reset(fields);
    this.message.set('');
  }

  // NEW: reset() goes back to the start values
  startNew(): void {
    this.editingId.set(null);
    this.form.reset();
    this.message.set('');
  }

  // CREATE OR UPDATE
  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // show every message
      this.formElement()
        .nativeElement.querySelector<HTMLElement>('.ng-invalid[formControlName]')
        ?.focus();
      return;
    }
    const fields: UserFields = this.form.getRawValue();
    const id = this.editingId();
    const fail = this.failNextSave() ? '?fail=500' : '';
    this.failNextSave.set(false);
    const request = id
      ? this.http.put<User>(`api/users/${id}${fail}`, fields)
      : this.http.post<User>(`api/users${fail}`, fields);

    this.saving.set(true);
    this.send(
      `${id ? `PUT api/users/${id}` : 'POST api/users'}${fail}`,
      request.pipe(finalize(() => this.saving.set(false))),
      (saved) => {
        this.users.update((users) =>
          id ? users.map((user) => (user.id === id ? saved : user)) : [...users, saved],
        );
        this.startNew();
        this.message.set(`${id ? 'Saved' : 'Created'} ${saved.name}.`);
      },
    );
  }

  // DELETE
  remove(user: User): void {
    this.send(`DELETE api/users/${user.id}`, this.http.delete(`api/users/${user.id}`), () => {
      this.users.update((users) => users.filter((row) => row.id !== user.id));
      if (this.editingId() === user.id) this.startNew();
    });
  }

  show(name: keyof UserFields): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  // EVERY REQUEST, logged with its result
  private send<T>(label: string, request: Observable<T>, done: (body: T) => void): void {
    request.subscribe({
      next: (body) => {
        this.requests.update((log) => [...log, `${label} → ok`]);
        done(body);
      },
      error: (error: HttpErrorResponse) => {
        this.requests.update((log) => [...log, `${label} → ${error.status}`]);
        // keep what the user typed, so they can try again
        this.message.set(
          `Couldn't save: the server said ${error.status}. Your changes are still here.`,
        );
      },
    });
  }
}
