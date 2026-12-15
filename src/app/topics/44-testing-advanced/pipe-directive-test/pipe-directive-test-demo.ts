import { Component, signal } from '@angular/core';
import { CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { labCase } from '../_shared/lab-case';
import { Highlight } from './highlight';
import { YenPipe } from './yen.pipe';

/** Pipes are classes you call; directives need a small host component. */
@Component({
  imports: [CaseList, Highlight, YenPipe],
  selector: 'app-pipe-directive-test-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './pipe-directive-test-demo.html',
})
export default class PipeDirectiveTestDemo {
  protected readonly amount = signal(1234.4);
  protected readonly color = signal('gold');

  protected readonly cases = [
    labCase('new YenPipe().transform(1234.4) · (980) · (null)', (lab) =>
      lab.pipeDirectiveCases.pipeDirect(),
    ),
    labCase('The pipe inside a host template', (lab) => lab.pipeDirectiveCases.pipeInTemplate()),
    labCase('queryAll(By.directive(Highlight)) on 3 paragraphs', (lab) =>
      lab.pipeDirectiveCases.directive(),
    ),
    labCase("The host changes [appHighlight] to 'tomato'", (lab) =>
      lab.pipeDirectiveCases.directiveInput(),
    ),
  ];
}
