import { Component, signal } from '@angular/core';
import { CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { labCase, loadAdvancedLab } from '../_shared/lab-case';

/** Guards and routes: RouterTestingHarness navigates for real inside the test. */
@Component({
  imports: [CaseList],
  selector: 'app-guard-router-test-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './guard-router-test-demo.html',
})
export default class GuardRouterTestDemo {
  protected readonly user = signal<string | null>(null);
  protected readonly result = signal('');

  protected async navigate(): Promise<void> {
    this.result.set(await (await loadAdvancedLab()).routerCases.navigate(this.user()));
  }

  protected readonly cases = [
    labCase("A guest: harness.navigateByUrl('/kitchen')", (lab) => lab.routerCases.guest()),
    labCase("Signed in as Sanji: navigateByUrl('/kitchen', KitchenPage)", (lab) =>
      lab.routerCases.signedIn(),
    ),
    labCase('authGuard called as a function in runInInjectionContext()', (lab) =>
      lab.routerCases.guardFunction(),
    ),
    labCase('authGuard(route, state) called directly', (lab) => lab.routerCases.guardOutside()),
  ];
}
