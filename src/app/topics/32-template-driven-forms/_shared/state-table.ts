import { Component, computed, input } from '@angular/core';
import { AbstractControl, NgForm } from '@angular/forms';
import { watchControl } from './control-watch';

/** The live state of one control, group or form: status, touched, dirty, value, errors. */
@Component({
  selector: 'app-state-table',
  template: `
    <dl class="states mono">
      @for (row of rows(); track row.name) {
        <div class="state" [class.on]="row.on" [class.wide]="row.wide">
          <dt>{{ row.name }}</dt>
          <dd>{{ row.value }}</dd>
        </div>
      }
    </dl>
  `,
  styles: `
    .states {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr));
      gap: var(--space-1);
      margin: 0;
      font-size: var(--fs-xs);
    }
    .state {
      display: grid;
      gap: 2px;
      padding: var(--space-1) var(--space-2);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      min-width: 0;
    }
    .state.on {
      border-color: var(--accent);
    }
    .state.wide {
      grid-column: 1 / -1;
    }
    dt {
      color: var(--text-muted);
    }
    dd {
      margin: 0;
      overflow-wrap: anywhere;
    }
  `,
})
export class StateTable {
  /** The control, ngModelGroup's group or the form's FormGroup. */
  readonly control = input<AbstractControl | null | undefined>();
  /** Pass the NgForm to also show `submitted`. */
  readonly form = input<NgForm>();

  private readonly version = watchControl(() => this.control());

  protected readonly rows = computed(() => {
    this.version();
    const control = this.control();
    if (!control) return [];
    const rows: { name: string; value: string; on: boolean; wide?: boolean }[] = [
      { name: 'status', value: control.status, on: control.status !== 'VALID' },
      { name: 'valid', value: String(control.valid), on: control.valid },
      { name: 'touched', value: String(control.touched), on: control.touched },
      { name: 'dirty', value: String(control.dirty), on: control.dirty },
    ];
    const form = this.form();
    if (form) rows.push({ name: 'submitted', value: String(form.submitted), on: form.submitted });
    rows.push(
      { name: 'value', value: JSON.stringify(control.value), on: false, wide: true },
      { name: 'errors', value: JSON.stringify(control.errors), on: !!control.errors, wide: true },
    );
    return rows;
  });
}
