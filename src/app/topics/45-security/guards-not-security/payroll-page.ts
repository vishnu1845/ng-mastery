import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The "secret" page. Everything in this file is downloaded by the browser, guard or not. */
@Component({
  selector: 'app-payroll-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<h4>Payroll</h4><p>Kakashi: 9,000,000 yen</p>',
})
export default class PayrollPage {}
