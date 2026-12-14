import { Component, inject, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { downloadedFiles, formatSize } from '../../41-build-compilation/_shared/build-files';
import { loadTestbedLab } from '../_shared/lab';
import { RamenCounter, RamenPrices } from './ramen-counter';

/** TestBed and the ComponentFixture: render a component in a test and talk to it. */
@Component({
  imports: [CaseList, RamenCounter],
  selector: 'app-testbed-fixture-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './testbed-fixture-demo.html',
})
export default class TestbedFixtureDemo {
  private readonly sitePrices = inject(RamenPrices);
  protected readonly log = signal<string[]>([]);

  /** Runs the steps of ramen-counter.spec.ts and logs what each one saw. */
  protected async runSpec(): Promise<void> {
    this.log.set(['Starting TestBed…']);
    this.log.set(await (await loadTestbedLab()).runRamenSpec());
  }

  protected readonly cases: Case[] = [
    {
      code: 'TestBed.createComponent(RamenCounter), read before any render',
      run: async () => {
        const before = new Set(downloadedFiles().map((file) => file.url));
        const lab = await loadTestbedLab();
        const text = await lab.fixtureCases.firstRender();
        const added = downloadedFiles().filter(
          (file) => !before.has(file.url) && file.url.includes('/testing-lab/'),
        );
        const bytes = added.reduce((sum, file) => sum + file.bytes, 0);
        return `"${text}" · TestBed bundle downloaded: ${added.length ? formatSize(bytes) : 'already loaded'}`;
      },
    },
    {
      code: "fixture.componentRef.setInput('customer', 'Goku'): before and after whenStable()",
      run: async () => (await loadTestbedLab()).fixtureCases.setInput(),
    },
    {
      code: "fixture.debugElement.query(By.css('button')).triggerEventHandler('click')",
      run: async () => (await loadTestbedLab()).fixtureCases.query(),
    },
    {
      code: '{ provide: RamenPrices, useValue: { perBowl: 1000 } }: a fake service',
      run: async () => (await loadTestbedLab()).fixtureCases.fakeService(this.sitePrices.perBowl),
    },
    {
      code: "TestBed.inject(RamenPrices) vs the component's and this page's",
      run: async () => (await loadTestbedLab()).fixtureCases.inject(this.sitePrices),
    },
    {
      code: "Two tests in a row: does the second see the first one's clicks?",
      run: async () => (await loadTestbedLab()).fixtureCases.isolation(),
    },
  ];
}
