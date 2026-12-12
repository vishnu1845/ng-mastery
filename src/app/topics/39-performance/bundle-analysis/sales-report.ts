import { Component } from '@angular/core';
import { NAMES } from '../_shared/work';

/** A "heavy" screen that only some users open: loaded with import(), so it is its own chunk. */
@Component({
  selector: 'app-sales-report',
  template: `
    <table class="table">
      <thead>
        <tr>
          <th>Seller</th>
          <th>Orders</th>
        </tr>
      </thead>
      <tbody>
        @for (row of rows; track row.name) {
          <tr>
            <td>{{ row.name }}</td>
            <td>{{ row.orders }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    .table {
      width: 100%;
      font-size: var(--fs-xs);
    }
    td:last-child {
      text-align: right;
    }
  `,
})
export class SalesReport {
  protected readonly rows = NAMES.slice(0, 4).map((name, i) => ({ name, orders: 40 - i * 7 }));
}
