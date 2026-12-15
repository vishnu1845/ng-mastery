import { Component, signal } from '@angular/core';
import { CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { labCase, loadAdvancedLab } from '../_shared/lab-case';

/** HttpTestingController: the test answers the requests; nothing leaves the browser. */
@Component({
  imports: [CaseList],
  selector: 'app-http-testing-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './http-testing-demo.html',
})
export default class HttpTestingDemo {
  protected readonly result = signal('');

  protected async answer(kind: 'flush' | 'serverError' | 'verify'): Promise<void> {
    this.result.set(await (await loadAdvancedLab()).httpCases[kind]());
  }

  protected readonly cases = [
    labCase("menu(2), then expectOne(req => req.url === '/api/menu').flush([Ramen])", (lab) =>
      lab.httpCases.flush(),
    ),
    labCase("menu() never subscribed, then expectOne('/api/menu')", (lab) =>
      lab.httpCases.noRequestSent(),
    ),
    labCase('A request left unanswered, then verify()', (lab) => lab.httpCases.verify()),
    labCase("flush('Kitchen on fire', { status: 500, statusText: 'Server Error' })", (lab) =>
      lab.httpCases.serverError(),
    ),
    labCase("addItem(Mochi), then expectOne({ method: 'POST', url: '/api/menu' })", (lab) =>
      lab.httpCases.post(),
    ),
  ];
}
