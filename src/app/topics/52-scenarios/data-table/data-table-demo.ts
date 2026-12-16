import { httpResource } from '@angular/common/http';
import { Component, EnvironmentInjector, inject } from '@angular/core';
import { MOCK_DATA, User } from '@core/mock-api/mock-data';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { UserTable } from './user-table';

const firstNames = (users: User[]) => users.map((user) => user.name.split(' ')[0]).join(', ');

@Component({
  selector: 'app-data-table-demo',
  imports: [CaseList, UserTable],
  templateUrl: './data-table-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class DataTableDemo {
  private readonly env = inject(EnvironmentInjector);
  /** The live table's rows, loaded once; everything after that runs in the browser. */
  protected readonly users = httpResource<User[]>(() => 'api/users');

  /** The table with the 8 mock users (detached: the cases read its signals). */
  private table(run: (table: UserTable) => string): Promise<string> {
    return measure(UserTable, this.env, (box) => {
      box.ref.setInput('users', MOCK_DATA.users);
      return run(box.instance);
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'At the start: sort by name ascending, 3 per page',
      run: () =>
        this.table(
          (table) => `${firstNames(table.visible())} · page ${table.page()} of ${table.pages()}`,
        ),
    },
    {
      code: "toggleSort('name') again: descending",
      run: () =>
        this.table((table) => {
          table.toggleSort('name');
          return `${firstNames(table.visible())} · direction: ${table.sort().direction}`;
        }),
    },
    {
      code: "toggleSort('city')",
      run: () =>
        this.table((table) => {
          table.toggleSort('city');
          return table
            .visible()
            .map((user) => `${user.city} (${user.name.split(' ')[0]})`)
            .join(', ');
        }),
    },
    {
      code: "filter.set('editor')",
      run: () =>
        this.table((table) => {
          table.filter.set('editor');
          return `${table.sorted().length} rows: ${firstNames(table.sorted())} · pages: ${table.pages()}`;
        }),
    },
    {
      code: "On page 3, then filter.set('a')",
      run: () =>
        this.table((table) => {
          table.page.set(3);
          const before = table.page();
          table.filter.set('a');
          return `page ${before} → ${table.page()} (linkedSignal reset it) · ${table.sorted().length} rows`;
        }),
    },
    {
      code: 'Read the page, then page.set(2): which steps run again?',
      run: () =>
        this.table((table) => {
          table.visible();
          const before = { ...table.runs };
          table.page.set(2);
          table.visible();
          return `filter ran ${table.runs.filter - before.filter} times · sort ${table.runs.sort - before.sort} · slice ${table.runs.slice - before.slice}`;
        }),
    },
    {
      code: "filter.set(' PUNE ') (case and spaces)",
      run: () =>
        this.table((table) => {
          table.filter.set(' PUNE ');
          return `${table.sorted().length} row: ${table.sorted()[0]?.name}`;
        }),
    },
  ];
}
