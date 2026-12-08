import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { applyEach, form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { FieldErrors } from '@shared/forms/field-errors';

export interface Member {
  name: string;
  role: string;
}

// ARRAYS: the model holds an array; applyEach() puts rules on every item
@Component({
  selector: 'app-team-form',
  imports: [FormField, FormRoot, FieldErrors, JsonPipe],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formRoot]="team" class="form">
      <div class="field">
        <label for="tm-name">Team</label>
        <input id="tm-name" [formField]="team.name" />
      </div>
      <fieldset class="form-group">
        <legend>members (1 to 4)</legend>
        @for (member of team.members; track member; let i = $index) {
          <div class="member">
            <label class="visually-hidden" [for]="'tm-member-' + i">Member {{ i + 1 }} name</label>
            <input [id]="'tm-member-' + i" [formField]="member.name" placeholder="Name" />
            <label class="visually-hidden" [for]="'tm-role-' + i">Member {{ i + 1 }} role</label>
            <input [id]="'tm-role-' + i" [formField]="member.role" placeholder="Role" />
            <button
              type="button"
              class="btn btn-ghost"
              [attr.aria-label]="'Remove member ' + (i + 1)"
              (click)="remove(i)"
            >
              ×
            </button>
          </div>
        }
        <app-field-errors
          id="tm-members-errors"
          label="Members"
          [errors]="team.members().errors()"
        />
      </fieldset>
      <div class="form-actions">
        <button type="button" class="btn" (click)="add()">Add member</button>
      </div>
    </form>
    <pre class="live mono">model(): {{ model() | json }}  valid: {{ team().valid() }}</pre>
  `,
  styles: `
    .member {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
      gap: var(--space-2);
    }
  `,
})
export class TeamForm {
  readonly model = signal({
    name: 'Team 7',
    members: [
      { name: 'Naruto', role: 'Ninja' },
      { name: 'Sakura', role: 'Medic' },
    ] as Member[],
  });

  readonly team = form(this.model, (path) => {
    required(path.name);
    applyEach(path.members, (member) => {
      required(member.name, { message: 'Every member needs a name.' });
    });
    validate(path.members, ({ value }) =>
      value().length > 4 ? { kind: 'tooMany', message: 'At most four members.' } : undefined,
    );
  });

  // ADD AND REMOVE: change the model; the fields follow
  add(): void {
    this.model.update((team) => ({ ...team, members: [...team.members, { name: '', role: '' }] }));
  }

  remove(index: number): void {
    this.model.update((team) => ({ ...team, members: team.members.filter((_, i) => i !== index) }));
  }
}
