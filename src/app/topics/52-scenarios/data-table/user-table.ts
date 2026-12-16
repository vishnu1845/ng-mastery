import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';

export type SortKey = 'name' | 'role' | 'city';
export interface Sort {
  key: SortKey;
  direction: 'asc' | 'desc';
}

/** Filter, sort and pages on the client: each step is a computed of the one before. */
@Component({
  selector: 'app-user-table',
  template: `
    <input
      type="search"
      class="filter"
      aria-label="Filter users"
      placeholder="Filter by name, role or city"
      [value]="filter()"
      (input)="filter.set(text($event))"
    />
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            @for (column of columns; track column) {
              <th [attr.aria-sort]="ariaSort(column)">
                <button type="button" class="sort" (click)="toggleSort(column)">
                  {{ column }}
                  {{ sort().key === column ? (sort().direction === 'asc' ? '▲' : '▼') : '' }}
                </button>
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (user of visible(); track user.id) {
            <tr>
              <td>{{ user.name }}</td>
              <td>{{ user.role }}</td>
              <td>{{ user.city }}</td>
            </tr>
          } @empty {
            <tr>
              <td colspan="3" class="muted">No users match "{{ filter() }}"</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    <nav class="row pager" aria-label="Table pages">
      <button
        type="button"
        class="btn-ghost"
        [disabled]="page() === 1"
        (click)="page.set(page() - 1)"
      >
        Previous
      </button>
      <span class="mono">Page {{ page() }} of {{ pages() }} · {{ sorted().length }} rows</span>
      <button
        type="button"
        class="btn-ghost"
        [disabled]="page() === pages()"
        (click)="page.set(page() + 1)"
      >
        Next
      </button>
    </nav>
  `,
  styles: `
    .filter {
      width: 100%;
    }
    .sort {
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      font-weight: 600;
      text-transform: capitalize;
      cursor: pointer;
    }
    .pager {
      margin-top: var(--space-2);
    }
  `,
})
export class UserTable {
  readonly users = input<User[]>([]);
  readonly pageSize = 3;
  protected readonly columns: SortKey[] = ['name', 'role', 'city'];

  readonly filter = signal('');
  readonly sort = signal<Sort>({ key: 'name', direction: 'asc' });
  /** How often each step really ran (to show what memoization saves). */
  readonly runs = { filter: 0, sort: 0, slice: 0 };

  readonly filtered = computed(() => {
    this.runs.filter++;
    const term = this.filter().trim().toLowerCase();
    return term
      ? this.users().filter((user) =>
          [user.name, user.role, user.city].some((value) => value.toLowerCase().includes(term)),
        )
      : this.users();
  });

  readonly sorted = computed(() => {
    this.runs.sort++;
    const { key, direction } = this.sort();
    const sign = direction === 'asc' ? 1 : -1;
    return [...this.filtered()].sort((a, b) => sign * a[key].localeCompare(b[key]));
  });

  /** Back to page 1 whenever the filter or the sort changes; set freely otherwise. */
  readonly page = linkedSignal({
    source: () => [this.filter(), this.sort()],
    computation: () => 1,
  });

  readonly pages = computed(() => Math.max(1, Math.ceil(this.sorted().length / this.pageSize)));

  readonly visible = computed(() => {
    this.runs.slice++;
    const start = (this.page() - 1) * this.pageSize;
    return this.sorted().slice(start, start + this.pageSize);
  });

  /** The same column flips the direction; another column starts ascending. */
  toggleSort(key: SortKey): void {
    this.sort.update((sort) =>
      sort.key === key
        ? { key, direction: sort.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' },
    );
  }

  protected ariaSort(column: SortKey): string | null {
    const sort = this.sort();
    if (sort.key !== column) return null;
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
