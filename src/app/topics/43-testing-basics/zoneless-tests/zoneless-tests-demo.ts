import { Component, signal } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { loadTestbedLab } from '../_shared/lab';

/** Zoneless tests: no zone to tell the fixture "something changed", so tests wait for Angular. */
@Component({
  imports: [CaseList],
  selector: 'app-zoneless-tests-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './zoneless-tests-demo.html',
})
export default class ZonelessTestsDemo {
  protected readonly timeline = signal<string[]>([]);

  /** Starts a save in a test and samples the screen. */
  protected async watchSave(): Promise<void> {
    this.timeline.set(['Starting TestBed…']);
    this.timeline.set(await (await loadTestbedLab()).watchSave());
  }

  protected readonly cases: Case[] = [
    {
      code: 'TestBed.createComponent(OrderStatus): which change detection, which autoDetect?',
      run: async () => (await loadTestbedLab()).zonelessCases.defaults(),
    },
    {
      code: "status.set('paid'): read right away, then after await fixture.whenStable()",
      run: async () => (await loadTestbedLab()).zonelessCases.signalChange(),
    },
    {
      code: "note = 'gift wrap' (a plain field, OnPush component) + whenStable(), then detectChanges()",
      run: async () => (await loadTestbedLab()).zonelessCases.plainField(),
    },
    {
      code: 'fixture.whenStable() with nothing pending, and while save() runs',
      run: async () => (await loadTestbedLab()).zonelessCases.whenStable(),
    },
    {
      code: 'fixture.autoDetectChanges(false) in a zoneless test',
      run: async () => (await loadTestbedLab()).zonelessCases.autoDetectOff(),
    },
    {
      code: "status.set('paid'), then fixture.detectChanges(): no await",
      run: async () => (await loadTestbedLab()).zonelessCases.detectChanges(),
    },
  ];
}
