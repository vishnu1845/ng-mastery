import { Component, signal } from '@angular/core';
import { CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { labCase, loadAdvancedLab } from '../_shared/lab-case';

/** Fakes: vi.fn(), useValue, useClass, vi.spyOn and canned answers. */
@Component({
  imports: [CaseList],
  selector: 'app-mocking-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './mocking-demo.html',
})
export default class MockingDemo {
  protected readonly answer = signal<'paid' | 'declined' | 'throws'>('paid');
  protected readonly result = signal('');

  protected async pay(): Promise<void> {
    this.result.set(await (await loadAdvancedLab()).mockingCases.live(this.answer()));
  }

  protected readonly cases = [
    labCase(
      "{ provide: PaymentApi, useValue: { charge: vi.fn().mockResolvedValue('paid') } }",
      (lab) => lab.mockingCases.useValue(),
    ),
    labCase(
      "charge: vi.fn().mockRejectedValue(new Error('Card declined')) + vi.spyOn(analytics, 'track')",
      (lab) => lab.mockingCases.rejected(),
    ),
    labCase("vi.spyOn(analytics, 'track'): with and without mockImplementation", (lab) =>
      lab.mockingCases.spyCallsThrough(),
    ),
    labCase(
      "mockResolvedValueOnce('declined').mockResolvedValueOnce('paid').mockResolvedValue('paid again')",
      (lab) => lab.mockingCases.sequence(),
    ),
    labCase('{ provide: PaymentApi, useClass: FakePaymentApi }', (lab) =>
      lab.mockingCases.useClass(),
    ),
  ];
}
