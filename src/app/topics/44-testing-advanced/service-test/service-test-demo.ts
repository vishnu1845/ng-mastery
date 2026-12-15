import { Component, inject } from '@angular/core';
import { CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { labCase } from '../_shared/lab-case';
import { CartService } from './cart-service';

/** Testing a service: TestBed.inject(), fakes for its dependencies, a fresh one per test. */
@Component({
  imports: [CaseList],
  selector: 'app-service-test-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './service-test-demo.html',
})
export default class ServiceTestDemo {
  protected readonly cart = inject(CartService);

  protected readonly cases = [
    labCase('new CartService(): outside an injection context', (lab) =>
      lab.serviceCases.withoutInjector(),
    ),
    labCase('TestBed.inject(CartService): add Ramen and Gyoza', (lab) => lab.serviceCases.inject()),
    labCase('Two tests in a row: does the next one see the first cart?', (lab) =>
      lab.serviceCases.fresh(),
    ),
    labCase('{ provide: PriceList, useValue: { priceOf: () => 100 } }', (lab) =>
      lab.serviceCases.fakeDependency(),
    ),
    labCase('TestBed.runInInjectionContext(() => new CartService())', (lab) =>
      lab.serviceCases.injectionContext(),
    ),
  ];
}
