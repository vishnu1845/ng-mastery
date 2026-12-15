import { Component } from '@angular/core';
import { CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { labCase } from '../_shared/lab-case';
import { MenuBoard } from './menu-board';

/** Component harnesses: a test API for a component, so tests don't depend on its DOM. */
@Component({
  imports: [CaseList, MenuBoard],
  selector: 'app-harnesses-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './harnesses-demo.html',
})
export default class HarnessesDemo {
  protected readonly cases = [
    labCase('loader.getAllHarnesses(OrderCardHarness) · getName() on each', (lab) =>
      lab.harnessCases.read(),
    ),
    labCase("loader.getHarness(OrderCardHarness.with({ name: 'Gyoza' })).getTotal()", (lab) =>
      lab.harnessCases.filter(),
    ),
    labCase('ramen.order(), then read the page', (lab) => lab.harnessCases.click()),
    labCase("getHarness(OrderCardHarness.with({ name: 'Sushi' })): no such card", (lab) =>
      lab.harnessCases.missing(),
    ),
    labCase('getHarnessOrNull(…Sushi) · hasHarness(…name: /^R/)', (lab) =>
      lab.harnessCases.optional(),
    ),
  ];
}
