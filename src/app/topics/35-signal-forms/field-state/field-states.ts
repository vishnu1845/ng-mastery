import { Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

/** Every state signal of one field, read live. */
@Component({
  selector: 'app-field-states',
  template: `
    <dl class="states mono">
      @for (row of rows(); track row.name) {
        <div class="state" [class.on]="row.on" [class.wide]="row.wide">
          <dt>{{ row.name }}()</dt>
          <dd>{{ row.value }}</dd>
        </div>
      }
    </dl>
  `,
  styleUrl: './field-states.scss',
})
export class FieldStates {
  readonly field = input.required<FieldTree<unknown>>();

  protected readonly rows = computed(() => {
    const state = this.field()();
    const flag = (name: string, value: boolean) => ({
      name,
      value: String(value),
      on: value,
      wide: false,
    });
    return [
      flag('valid', state.valid()),
      flag('invalid', state.invalid()),
      flag('pending', state.pending()),
      flag('touched', state.touched()),
      flag('dirty', state.dirty()),
      flag('disabled', state.disabled()),
      { name: 'value', value: JSON.stringify(state.value()), on: false, wide: true },
      {
        name: 'errors',
        value: JSON.stringify(state.errors().map((error) => error.kind)),
        on: state.errors().length > 0,
        wide: true,
      },
    ];
  });
}
